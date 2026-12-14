exec(open('s5_build.py').read().split("# ---------- shells ----------")[0])
# ===== chest skin + shirts =====
O2,W2,sh2,oa2,F2,S2=info['sb']
O3,W3,sh3,oa3,F3,S3=info['3pc']
r2=rgb('2');l2=lum('2')
def extend_rgb(img,mask,grow):
    m=(mask>0).astype(np.uint8);g=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*grow+1,2*grow+1)))
    fill=(g>0)&~(m>0)
    out=cv2.inpaint(img,(fill).astype(np.uint8)*255,3,cv2.INPAINT_TELEA) if fill.any() else img
    return out,g>0
# chest skin = opening minus shirt, from model-2 (open collar)
rr2=r2.astype(int)
hwv=58.5-np.maximum(0,(yy-294)*0.212)
skl=(rr2[...,0]-rr2[...,2]>=26)&(rr2[...,0]>rr2[...,1])&(rr2[...,1]>=rr2[...,2])&(lum('2')>95)&(yy>=262)&(yy<=420)&(np.abs(xx-263.5)<=hwv)
skl=cv2.morphologyEx(skl.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
n_,lab_,st_,_=cv2.connectedComponentsWithStats(skl)
sk2=np.zeros_like(skl)
for k in range(1,n_):
    if st_[k,cv2.CC_STAT_AREA]>200: sk2|=(lab_==k).astype(np.uint8)
skin=(sk2>0)
W2=W2&~skin
# tuck up under beard: replicate row 263 upward within neck columns
rgb2=r2.copy()
neck=(np.abs(xx-263.5)<=40)&(yy>=244)&(yy<263)
skin=skin|neck
for y in range(244,263): rgb2[y,:]=rgb2[263,:]
sk_bin=skin.astype(np.uint8)
sk_img,sk_grow=extend_rgb(rgb2,sk_bin,5)
sk_a=np.clip(blur(sk_grow,0.8),0,1)
sk_a*= (yy>=244)
save_rgba('skin-chest.png',sk_img,sk_a)
# shirt shading helper (white ref 232): normalized-convolution fill from VALID shirt pixels only
def shirt_sprite(name,i,Wm,sh,O,closed,tie_fill=None,cuffs=True,exclude=None):
    l=lum(i);b=bil(l,14)
    valid=(Wm&(sh>.5))&(yy>=244)
    if tie_fill is not None: valid&=~tie_fill
    r=rgb('2').astype(int);l_=lum('2')
    white=(l_>188)&(np.abs(r[...,0]-r[...,2])<26)&(np.abs(r[...,0]-r[...,1])<22)
    cz=(yy>=768)&(yy<=832)&((xx<132)|(xx>392))&white
    cz=cv2.morphologyEx(cz.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8))>0
    n_,lab_,st_,_=cv2.connectedComponentsWithStats(cz.astype(np.uint8))
    cm=np.zeros_like(cz)
    for k in range(1,n_):
        if st_[k,cv2.CC_STAT_AREA]>120:cm|=(lab_==k)
    bc=bil(lum('2'),14)
    base=np.where(cm,bc,b)
    valid=cv2.erode(valid.astype(np.uint8),np.ones((5,5),np.uint8))>0
    valid_all=valid|cm
    hw=58.5-np.maximum(0,(yy-294)*0.212)
    placket=(yy>=300)&(yy<=590)&(np.abs(xx-263.5)<=hw+14)
    w0=((Wm&(sh>.5))|(tie_fill if tie_fill is not None else False)).astype(np.uint8)
    wd=np.where(yy<300,cv2.dilate(w0,np.ones((3,3),np.uint8)),cv2.dilate(w0,np.ones((9,9),np.uint8)))>0
    region=wd|placket
    if closed:
        region|=(np.abs(xx-263.5)<=38)&(yy>=250)&(yy<=300)
    region&=(yy>=244)
    if exclude is not None: region&=~exclude
    cmu=cv2.dilate(cm.astype(np.uint8),np.ones((15,3),np.uint8))>0
    region|=cmu|cm
    sh_=np.where(valid_all,base,0).astype(np.float32);e=valid_all.astype(np.float32)
    for sg in (2,4,8,16,32):
        num=blur(sh_*e,sg);den=blur(e,sg);ok=(den>0.04)&(e==0)
        sh_=np.where(ok,num/np.maximum(den,1e-3),sh_);e=np.where(ok,1.0,e).astype(np.float32)
        sh_=np.where(e>0,sh_,0)
    shade=np.clip(sh_/232.0,0,2.5)
    y0=392 if closed else 556
    t=np.clip((yy-(y0-12))/30.0,0,1)
    flat=0.94-0.12*np.clip((yy-420)/170.0,0,1)
    shade=np.where(yy>=y0-12,(1-t)*shade+t*flat,shade)
    shade=np.where(shade<0.05,flat,shade)
    fa=np.clip(blur(region,0.8),0,1)*np.clip(alpha(i)+(cmu|cm)*1.0+placket*1.0,0,1)
    fa=np.where(region,fa,0)
    save_pack(name,shade,np.clip(fa,0,1))
    return fa,shade
# keep only the white-ish shirt component(s) inside opening (not skin): sh2>.5
skin_core=cv2.erode(skin.astype(np.uint8),np.ones((3,3),np.uint8))>0
fa_o,_=shirt_sprite('shirt-open.png','2',W2,sh2,O2,False,exclude=skin_core&(yy>=262))
tie_fill=cv2.dilate(tie_poly.astype(np.uint8),np.ones((5,5),np.uint8))>0
fa_c,_=shirt_sprite('shirt-closed.png','3',W3,sh3,O3,True,tie_fill=tie_fill&(yy<470))
# ===== tie / bowtie =====
l3=lum('3');b3=bil(l3,18,1.5)
ta=polymask(TIE_PTS)
tie_core=ta
edge_dil=cv2.dilate(ta.astype(np.uint8),np.ones((7,7),np.uint8))>0
a_t=np.where(yy<398,edge_dil*(1-smooth(l3,85,160)),blur(ta,0.9))
a_t=np.clip(a_t,0,1)*np.where(yy<398,1,1)
a_t=np.minimum(a_t,np.clip(blur(edge_dil,0.8),0,1))
mt=b3[ta].mean()
save_pack('tie-long.png',np.clip(b3/mt,0,2.5),a_t)
l5=lum('5');b5=bil(l5,18,0.8)
bd=cv2.dilate(bow_poly.astype(np.uint8),np.ones((9,9),np.uint8))>0
a_b=bd*(1-smooth(l5,70,125))
mb=b5[bow_poly&(l5<80)].mean()
save_pack('tie-bow.png',np.clip(b5/mb,0,2.5),np.clip(a_b,0,1))
print('tie mean',mt,'bow mean',mb)
# ===== trousers per cut =====
HIPL,HIPR=114,409
for c,i in CUTS.items():
    wsc=ws_all[c] if 'ws_all' in globals() else WS[i].copy()
    if c=='3pc':
        wsc=wsc.copy();wsc[polymask([(228,745),(240,744),(262,706),(286,744),(297,745),(297,860),(228,860)])]=2
    A=alpha(i);l=lum(i)
    vis=(wsc==2)&(A>.5)&(yy>=700)
    vis=cv2.morphologyEx(vis.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
    full=(A>.05)&(yy>=640)&(xx>=HIPL)&(xx<=HIPR)&~bg_gap(i)
    full|=vis
    sc=30 if c in('3pc','db') else 18
    b=bil(l,sc,2.6 if c=='3pc' else 0.8)
    mean=b[vis].mean()
    sh=np.clip(b/mean,0,2.5)
    e=(cv2.erode(vis.astype(np.uint8),np.ones((5,5),np.uint8))>0).astype(np.float32)
    for sg in (3,6,12,24,48):
        num=blur(sh*e,sg);den=blur(e,sg);ok=(den>0.03)&(e==0)
        sh=np.where(ok,num/np.maximum(den,1e-3),sh);e=np.where(ok,1.0,e).astype(np.float32)
    sh=np.where(e>0,sh,1.0)
    al=np.clip(blur(full,0.7),0,1)*np.clip(np.maximum(A,vis*1.0),0,1)
    al[yy<640]=0
    save_pack(f'trousers-{c}.png',sh,al)
print('built')
