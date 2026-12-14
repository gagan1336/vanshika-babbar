exec(open('s4_build.py').read().split("# ---------------- HEAD")[0])
CUTS={'db':'1','sb':'2','3pc':'3','blz':'4','tux':'5'}
def bil(l,sc,pre=0):
    x=l.astype(np.float32)
    if pre: x=cv2.GaussianBlur(x,(0,0),pre)
    x=cv2.bilateralFilter(np.clip(x,0,255).astype(np.uint8),9,sc,4).astype(np.float32)
    return cv2.GaussianBlur(x,(0,0),0.9)
def polymask(pts):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array(pts,np.int32)],1);return m>0
SLOPE=0.212
def opening(i,extra=None):
    l=lum(i);r=rgb(i).astype(np.float32)
    hw=58.5-np.maximum(0,(yy-294)*SLOPE)
    P=(yy>=250)&(yy<=585)&(np.abs(xx-263.5)<=hw+12)
    ring=cv2.dilate(P.astype(np.uint8),np.ones((31,31),np.uint8))>0
    ring&=~(cv2.dilate(P.astype(np.uint8),np.ones((9,9),np.uint8))>0);ring&=(yy>=330)&(yy<=480)&(alpha(i)>.9)
    F=np.median(r[ring],0)
    top=P&(l>np.percentile(l[P],78));S=np.median(r[top],0)
    d=S-F;t=((r-F)@d)/(d@d);sh=smooth(t,.35,.65)*P
    Wm=(sh>.5)
    Wm=cv2.morphologyEx(Wm.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0
    wall=Wm|((yy<=261)&(np.abs(xx-263.5)<75))
    ff=(wall*255).astype(np.uint8);mk=np.zeros((H+2,W+2),np.uint8);cv2.floodFill(ff,mk,(0,H-1),128)
    O=(ff!=128)&(yy>=250)&P
    rr=r.astype(int);sk=(rr[...,0]-rr[...,2]>=45)&(rr[...,0]>rr[...,1])&(rr[...,1]>rr[...,2])&P&(l>90)
    sk=cv2.morphologyEx(sk.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0
    O|=sk
    if extra is not None:O|=extra
    sl={'1':.36,'3':.36}.get(i,.212)
    O|=(yy>=262)&(yy<=420)&(np.abs(xx-263.5)<=58.5-np.maximum(0,(yy-294)*sl)-10)
    O=cv2.morphologyEx(O.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
    open_a=np.clip(np.maximum(blur(O,0.7),sh*(cv2.dilate(O.astype(np.uint8),np.ones((5,5),np.uint8))>0)),0,1)
    return O,Wm,sh,open_a,F,S
TIE_PTS=[(250,299),(277,299),(284,308),(285,322),(278,334),(279,342),(284,362),(285,400),(281,425),(273,450),(263,466),(253,450),(244,425),(240,400),(241,362),(247,342),(248,334),(241,322),(242,308)]
BOW_PTS=[(219,292),(262,288),(308,290),(310,328),(304,341),(286,326),(263,320),(240,326),(222,341),(217,329)]
tie_poly=polymask(TIE_PTS);bow_poly=polymask(BOW_PTS)
info={}
for c,i in CUTS.items():
    extra=None
    if c=='3pc':extra=cv2.dilate(tie_poly.astype(np.uint8),np.ones((3,3),np.uint8))>0
    if c=='tux':extra=cv2.dilate(bow_poly.astype(np.uint8),np.ones((5,5),np.uint8))>0
    info[c]=opening(i,extra)
    print(c,'opening px',int(info[c][0].sum()))
# ---------- shells ----------
ws={c:WS[i].copy() for c,i in CUTS.items()}
ws['3pc'][polymask([(232,744),(240,744),(262,706),(286,744),(294,744),(294,640),(232,640)])]=1
ws['3pc'][polymask([(228,745),(240,744),(262,706),(286,744),(297,745),(297,860),(228,860)])]=2
for c,i in CUTS.items():
    O,Wm,sh,open_a,F,S=info[c]
    A=alpha(i);l=lum(i);r=rgb(i).astype(int)
    white=(l>188)&(np.abs(r[...,0]-r[...,2])<26)&(np.abs(r[...,0]-r[...,1])<22)
    cuffz=(yy>=770)&(yy<=830)&((xx<132)|(xx>392))
    hc=((ws[c]==3)&(yy>=800))|(white&cuffz)
    hk=np.load('hands_mask.npy')>0
    hd=cv2.dilate(hk.astype(np.uint8),np.ones((9,9),np.uint8))>0
    base=(A>.05)&~bg_gap(i)&(yy>=250)&(ws[c]!=2)&~hc
    base&=~((yy>=860)&(xx>=108)&(xx<=416))
    base&=~((yy>=800)&((xx<113)|(xx>411)))
    fillz=hd&(yy>=796)&(yy<=846)&(xx>=113)&(xx<=411)&(ws[c]!=2)
    base|=fillz
    shell_a=np.clip(blur(base,0.7),0,1)*np.clip(np.maximum(A,fillz*1.0),0,1)*(1-open_a)
    shell_a[yy<250]=0
    shell_a[(yy<264)&(np.abs(xx-263.5)<62)]=0
    n_,lab_,st_,_=cv2.connectedComponentsWithStats((shell_a>0.25).astype(np.uint8),connectivity=8)
    big=np.zeros(shell_a.shape,bool)
    for k in range(1,n_):
        if st_[k,cv2.CC_STAT_AREA]>3000: big|=(lab_==k)
    shell_a=shell_a*np.clip(blur(big,0.8)+0.0,0,1)*(cv2.dilate(big.astype(np.uint8),np.ones((3,3),np.uint8))>0)
    sc=30 if c in('3pc',) else (22 if c in('db','tux') else 16)
    pre=2.6 if c=='3pc' else 0
    b=bil(l,sc,pre)
    core=(shell_a>.98)
    mean=b[core].mean()
    shade=np.clip(b/mean,0,2.5)
    e=(cv2.erode((shell_a>.97).astype(np.uint8),np.ones((7,7),np.uint8))>0).astype(np.float32)
    e=e*(~hd).astype(np.float32)
    for sg in (2.5,5,9,16):
        num=blur(shade*e,sg);den=blur(e,sg)
        ok=(den>0.05)&(e==0)
        shade=np.where(ok,num/np.maximum(den,1e-3),shade)
        e=np.where(ok,1.0,e).astype(np.float32)
    shade=np.where(e>0,shade,1.0)
    shell_a=np.where(fillz&(shell_a<1),np.maximum(shell_a,0.0)+0*shell_a,shell_a)
    save_pack(f'cut-{c}.png',shade,shell_a)
    # preview with flat colour
    prev=np.zeros((H,W,3),np.float32)+np.array([150,120,95],np.float32)*shade[...,None]
    np.save(f'shell_{c}.npy',shell_a)
print('shells done')
