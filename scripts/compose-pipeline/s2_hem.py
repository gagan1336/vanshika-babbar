import numpy as np,cv2
Z=np.load('aligned.npz')
def darkline(a):
    g=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2GRAY)
    cl=cv2.createCLAHE(clipLimit=6,tileGridSize=(8,8)).apply(g)
    cl=cv2.GaussianBlur(cl,(0,0),1.2).astype(np.float32)
    loc=cv2.GaussianBlur(cl,(0,0),7)
    d=((cl<loc-22)).astype(np.uint8)
    return cl,d
def trouser_mask(a,i):
    cl,d=darkline(a)
    # keep only rows 640..960 barrier; cap the side gaps at hem level
    bar=np.zeros_like(d);bar[640:960]=cv2.dilate(d,np.ones((3,3),np.uint8))[640:960]
    for xs in [(100,128),(396,424)]:
        xm=(xs[0]+xs[1])//2
        col=cl[820:880,xm-3:xm+3].mean(1);yh=820+int(np.argmin(col))
        bar[yh-2:yh+3,xs[0]-6:xs[1]+6]=1
    free=(1-bar).astype(np.uint8)*255
    reg=np.zeros(d.shape,np.uint8)
    seeds=[(190,1000),(335,1000),(263,905)]
    for sx,sy in seeds:
        f=free.copy();mm=np.zeros((1362,526),np.uint8)
        cv2.floodFill(f,mm,(sx,sy),128,flags=4|cv2.FLOODFILL_FIXED_RANGE)
        reg|=(f==128).astype(np.uint8)
    return reg
out={}
for i in '12345':
    a=Z[i];r=trouser_mask(a,i);out[i]=r
    vis=a[...,:3].copy();vis[r>0]=(vis[r>0]*.4+np.array([0,200,255])*.6).astype(np.uint8)
    cv2.imwrite(f'/tmp/fill{i}.png',cv2.cvtColor(vis[600:1000,60:470],cv2.COLOR_RGB2BGR))
np.savez_compressed('trousers_raw.npz',**out)
