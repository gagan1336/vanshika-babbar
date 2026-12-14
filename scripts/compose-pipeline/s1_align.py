import cv2,numpy as np,sys
from PIL import Image
D='/home/claude/bundle/public/images/atelier-tryon/'
def load(i): return np.array(Image.open(f'{D}model-{i}.png').convert('RGBA'))
M={i:load(i) for i in range(1,6)}
ref=cv2.cvtColor(M[2][...,:3],cv2.COLOR_RGB2GRAY).astype(np.float32)
mask=np.zeros(ref.shape,np.uint8); mask[0:300,150:380]=255; mask[770:990,60:470]=255
out={2:M[2]}
for i in (1,3,4,5):
    g=cv2.cvtColor(M[i][...,:3],cv2.COLOR_RGB2GRAY).astype(np.float32)
    w=np.eye(2,3,dtype=np.float32)
    cc,w=cv2.findTransformECC(ref,g,w,cv2.MOTION_AFFINE,(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,300,1e-7),mask,5)
    A=cv2.warpAffine(M[i],w,(524,1360),flags=cv2.INTER_LANCZOS4+cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    out[i]=A
    # residual check
    ga=cv2.cvtColor(A[...,:3],cv2.COLOR_RGB2GRAY).astype(np.float32)
    for n,(y0,y1,x0,x1) in {'head':(0,300,150,380),'hands':(770,990,60,470)}.items():
        d=np.abs(ga[y0:y1,x0:x1]-ref[y0:y1,x0:x1]).mean(); d0=np.abs(g[y0:y1,x0:x1]-ref[y0:y1,x0:x1]).mean()
        print(i,n,'mean abs diff before %.1f after %.1f'%(d0,d))
    print(i,'cc %.3f'%cc,np.round(w,3).tolist())
np.savez_compressed('aligned.npz',**{str(k):v for k,v in out.items()})
