import numpy as np
from PIL import Image
D='/home/claude/bundle/public/images/atelier-tryon/compose/'
def pack(n):
    p=np.array(Image.open(D+n)).astype(np.float32);return p[...,0]/100,p[...,2]/255
def over(dst,rgb,a):
    return dst*(1-a[...,None])+rgb*a[...,None]
def comp(cut,closed,tie,jac,trs,shirt=(245,243,238),tiec=(40,50,80)):
    out=np.full((1360,524,3),(215,210,205),np.float32)
    sh,a=pack(f'trousers-{cut}.png');out=over(out,np.array(trs)*sh[...,None],a)
    if not closed:
        s=np.array(Image.open(D+'skin-chest.png')).astype(np.float32);out=over(out,s[...,:3],s[...,3]/255)
    sh,a=pack('shirt-closed.png' if closed else 'shirt-open.png');out=over(out,np.array(shirt)*sh[...,None],a)
    if tie:
        sh,a=pack('tie-long.png' if tie=='long' else 'tie-bow.png');out=over(out,np.array(tiec)*sh[...,None],a)
    sh,a=pack(f'cut-{cut}.png');out=over(out,np.clip(np.array(jac)*sh[...,None],0,255),a)
    for n in ('hands.png','head.png'):
        s=np.array(Image.open(D+n)).astype(np.float32);out=over(out,s[...,:3],s[...,3]/255)
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8))
ims=[comp('sb',False,None,(130,110,92),(230,225,210)),
     comp('3pc',True,'long',(70,72,80),(60,50,45)),
     comp('tux',True,'bow',(40,38,45),(30,40,70),tiec=(25,25,28)),
     comp('blz',True,'long',(215,205,185),(60,60,66)),
     comp('db',False,None,(70,50,40),(40,52,78))]
s=Image.new('RGB',(524*5,1360));[s.paste(t,(k*524,0)) for k,t in enumerate(ims)];s.resize((1310,680)).save('/tmp/prev.png')
Image.fromarray(np.hstack([np.array(i)[200:620,120:420] for i in ims])).save('/tmp/prev_zoom.png')
