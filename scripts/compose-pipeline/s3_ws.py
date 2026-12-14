import numpy as np,cv2
Z=np.load('aligned.npz')
MK={ # jacket(1) / trouser(2) seeds per cut, in aligned coords
 '1':dict(j=[(170,770),(262,770),(350,770),(190,700),(340,700)],t=[(180,990),(345,990),(262,1000)]),
 '2':dict(j=[(170,780),(190,720),(355,780),(335,720)],t=[(180,990),(345,990),(262,900),(262,830)]),
 '3':dict(j=[(170,780),(190,720),(355,780),(335,720),(263,740)],t=[(180,990),(345,990),(262,930)]),
 '4':dict(j=[(170,780),(190,720),(355,780),(335,720)],t=[(180,990),(345,990),(262,900),(262,830)]),
 '5':dict(j=[(170,780),(190,720),(355,780),(335,720)],t=[(180,990),(345,990),(262,900),(262,830)]),
}
def run(i):
    a=Z[i];rgb=a[...,:3];al=a[...,3]
    g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY)
    cl=cv2.createCLAHE(clipLimit=4,tileGridSize=(8,8)).apply(g)
    cl=cv2.GaussianBlur(cl,(0,0),3.2 if i=='3' else 1.4)
    gx=cv2.Sobel(cl,cv2.CV_32F,1,0);gy=cv2.Sobel(cl,cv2.CV_32F,0,1)
    grad=np.uint8(np.clip(np.hypot(gx,gy)/4,0,255))
    mk=np.zeros(g.shape,np.int32)
    mk[al<30]=4
    for (x,y) in MK[i]['j']: cv2.circle(mk,(x,y),9,1,-1)
    for (x,y) in MK[i]['t']: cv2.circle(mk,(x,y),9,2,-1)
    # skin/hands: strong warm pixels low region
    for (x,y) in [(95,850),(100,895),(428,850),(423,895),(70,797),(455,797)]: cv2.circle(mk,(x,y),7,3,-1)
    for (x,y) in [(80,700),(80,765),(442,700),(442,765)]: cv2.circle(mk,(x,y),8,1,-1)
    img=cv2.merge([grad,grad,grad])
    ws=cv2.watershed(img,mk.copy())
    return ws
out={}
for i in '12345':
    ws=run(i);out[i]=ws
    a=Z[i];vis=a[...,:3].copy()
    col={1:(255,60,60),2:(60,200,255),3:(80,255,80),4:(0,0,0)}
    for k,c in col.items():
        m=ws==k;vis[m]=(vis[m]*.55+np.array(c)*.45).astype(np.uint8)
    cv2.imwrite(f'/tmp/ws{i}.png',cv2.cvtColor(vis[620:1000,60:470],cv2.COLOR_RGB2BGR))
np.savez_compressed('ws.npz',**out)
