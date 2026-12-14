import numpy as np,cv2,os
from PIL import Image
Z=np.load('aligned.npz');WS=np.load('ws.npz')
OUT='/home/claude/bundle/public/images/atelier-tryon/compose/'
os.makedirs(OUT,exist_ok=True)
H,W=1360,524
SC=100.0  # shade encoding scale
def rgb(i):return Z[i][...,:3]
def alpha(i):return Z[i][...,3].astype(np.float32)/255
def lum(i):
    a=rgb(i).astype(np.float32);return .299*a[...,0]+.587*a[...,1]+.114*a[...,2]
def save_rgba(name,rgb_,a):
    im=np.dstack([rgb_,np.clip(a*255,0,255).astype(np.uint8)]);Image.fromarray(im,'RGBA').save(OUT+name,optimize=True)
def save_pack(name,shade,al,g=None):
    R=np.clip(shade*SC,0,255).astype(np.uint8);B=np.clip(al*255,0,255).astype(np.uint8)
    G=np.zeros_like(R) if g is None else np.clip(g*255,0,255).astype(np.uint8)
    Image.fromarray(np.dstack([R,G,B]),'RGB').save(OUT+name,optimize=True)
def blur(m,s):return cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
def smooth(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
yy,xx=np.mgrid[0:H,0:W]
# studio-bg pockets that survived the alpha cut (between arms/torso and between fingers)
def bg_gap(i):
    l=lum(i);r=rgb(i).astype(int);ab=np.abs(r[...,0]-r[...,2])
    g=np.zeros((H,W),bool)
    g|=(yy>=415)&(yy<=815)&(((xx>=92)&(xx<=152))|((xx>=372)&(xx<=432)))&(l>195)&(ab<24)
    g|=(yy>=800)&(yy<=960)&(((xx>=90)&(xx<=135))|((xx>=395)&(xx<=435)))&(l>200)&(ab<22)
    return g
# ---------------- HEAD (model-2) ----------------
l2=lum('2');a2=alpha('2');r2=rgb('2').astype(int)
beard=(l2<82)&(yy>=236)&(yy<=290)&(xx>=205)&(xx<=322)
head=np.zeros((H,W),np.float32)
head[:246]=1
head[(yy>=246)&(yy<=290)]=0
# upper face/hair incl. side hair & ears down to y=268 outside the neck column
head[:246]=1
bm=beard.astype(np.uint8);bm=cv2.morphologyEx(bm,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
# keep beard component connected to upper head
n,lab=cv2.connectedComponents(bm);keep=np.zeros_like(bm)
for k in range(1,n):
    c=lab==k
    if (c&(yy<=250)).any(): keep|=c.astype(np.uint8)
hm=np.maximum(head,keep.astype(np.float32))
fm=(hm>0).astype(np.uint8)*255
ff=fm.copy();mk=np.zeros((H+2,W+2),np.uint8);cv2.floodFill(ff,mk,(0,H-1),128)
holes=(ff==0)
hm=np.maximum(hm,holes.astype(np.float32))
hm=np.where(yy<=290,hm,0)
for x in range(0,W):
    col=hm[246:291,x]>0
    if col.any() and 212<=x<=316:
        low=246+np.max(np.where(col)[0]);hm[246:low+1,x]=1
    elif col.any():
        hm[246:291,x]=0
# soft alpha at beard/neck boundary from luminance
soft=smooth(150-l2,25,60)
hm_soft=np.where((yy>=246),np.minimum(1,blur(hm,0.9))*np.maximum(soft,keep*0.0+blur(keep.astype(np.float32),0.8)*0+1.0*(keep>0)),hm)
edge=1-smooth(l2,58,98)
hm_soft=np.where(yy>=262,np.clip(blur(hm,0.9),0,1)*edge,np.where(yy>=246,np.clip(blur(hm,0.9),0,1),hm))
head_a=hm_soft*np.minimum(1,a2)
save_rgba('head.png',rgb('2'),head_a)
# ---------------- HANDS (model-2) ----------------
ws2=WS['2']
hand=(ws2==3)&(yy>=806)&(yy<=1010)&~bg_gap('2')
tri=(((xx>=92)&(xx<=126))|((xx>=398)&(xx<=432)))&(yy>=830)&(yy<=915)&(l2>165)&(np.abs(r2[...,0]-r2[...,2])<30)
hand&=~tri
white=(l2>188)&(np.abs(r2[...,0]-r2[...,2])<26)&(np.abs(r2[...,0]-r2[...,1])<22)
cuff_zone=(yy>=770)&(yy<=830)&((xx<132)|(xx>392))
hand&=~(white&cuff_zone)
hand=cv2.morphologyEx(hand.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
n,lab=cv2.connectedComponents(hand)
hk=np.zeros_like(hand)
for k in range(1,n):
    c=lab==k
    if c.sum()>1500: hk|=c.astype(np.uint8)
ha=np.clip(blur(hk,0.9),0,1)*np.minimum(1,a2)
save_rgba('hands.png',rgb('2'),ha)
print('head px',int((head_a>.5).sum()),'hand px',int((ha>.5).sum()))
np.save('hands_mask.npy',hk)
