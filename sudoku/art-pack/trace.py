# source pictures -> bg masks (white cleared, incl. pockets the game's own cutouts clear) -> smooth outlines in 1254-frame coordinates
import cv2, numpy as np, json
G='/home/claude/godsngoats/sudoku/art/clean/'
out={}; F=1254; M=64; R=F-2*M
sheet=[]
for k in ['g1','f1','g2','g3','g4','g5','g6','f6','g7','f7','g8','f8','g9']:
    im=cv2.imread(f'src/{k}.png',cv2.IMREAD_UNCHANGED); H,W=im.shape[:2]; bgr=im[:,:,:3]; al=im[:,:,3] if im.shape[2]==4 else np.full((H,W),255,np.uint8)
    native = al.min()==0 and (al<10).mean()>.1
    if native: fg=(al>127).astype(np.uint8); holes=[]
    else:
        light=(bgr.min(2)>=205).astype(np.uint8)
        n,lab,st,_=cv2.connectedComponentsWithStats(light,connectivity=4)
        edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
        bg=np.isin(lab,list(edge)); fg0=(~bg).astype(np.uint8)
        # biggest pieces only (drops paper specks); keep swirls and smoke
        n2,l2,s2,_=cv2.connectedComponentsWithStats(fg0,connectivity=8); fg0=np.isin(l2,[i for i in range(1,n2) if s2[i][4]>60]).astype(np.uint8)
        ys,xs=np.where(fg0); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        name=G+('sudoku-goat-' if k[0]=='g' else 'sudoku-faint-')+k[1]+'.png'; c=cv2.imread(name,cv2.IMREAD_UNCHANGED)[:,:,3]
        cy,cx=np.where(c>40); c=c[cy.min():cy.max()+1,cx.min():cx.max()+1]; print(k,'aspect src %.3f game %.3f'%((x1-x0)/(y1-y0),c.shape[1]/c.shape[0]))
        c=cv2.resize(c,(x1-x0,y1-y0),interpolation=cv2.INTER_LINEAR); big=np.full((H,W),0,np.uint8); big[y0:y1,x0:x1]=c
        holes=[]
        for i in range(1,n):
            if i in edge or st[i][4]<40: continue
            m=lab==i; col=np.median(bgr[m],0); white=col.min()>=246
            if white:
                gone=(big[m]<128).mean(); holes.append((int(st[i][0]),int(st[i][1]),int(st[i][4]),round(float(gone),2)))
                if gone>.35 or k[0]=='f' or k=='g3': fg0[m]=0
        fg=fg0
    fg=cv2.erode(fg,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))) 
    ys,xs=np.where(fg); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; w,h=x1-x0,y1-y0
    s=R/max(w,h); ox=M+(R-w*s)/2-x0*s; oy=M+R-h*s-y0*s
    rec=dict(native=bool(native),pic=[round(ox,2),round(oy,2),round(W*s,2),round(H*s,2)],scale=round(s,3),bbox=[int(x0),int(y0),int(w),int(h)])
    if not native:
        u=4; f=cv2.GaussianBlur(cv2.resize(fg.astype(np.float32),None,fx=u,fy=u,interpolation=cv2.INTER_LINEAR),(0,0),3.2); b=(f>.5).astype(np.uint8)
        cs,_=cv2.findContours(b,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); d=[];pts=0
        for c in cs:
            if cv2.contourArea(c)<25*u*u: continue
            p=cv2.approxPolyDP(c,1.3,True)[:,0,:]/u; p=np.round(p*s+[ox,oy],1); pts+=len(p)
            d.append('M'+'L'.join('%g %g'%tuple(q) for q in p)+'Z')
        rec['d']=''.join(d); print('  pieces',len(d),'points',pts,'chars',len(rec['d']),'white pockets',holes)
    out[k]=rec
    # preview on green
    if native: a=al.astype(np.float32)/255; pre=cv2.warpAffine(np.dstack([bgr,al]),np.float32([[s,0,ox],[0,s,oy]]),(F,F),flags=cv2.INTER_AREA); 
    else:
        m=np.zeros((F,F),np.uint8)
        polys=[np.round(np.array([[float(v) for v in q.split()] for q in part.strip('Z').split('L')])*16).astype(np.int32) for part in rec['d'].split('M')[1:]]
        cv2.fillPoly(m,polys,255,cv2.LINE_AA,4); pre=np.dstack([cv2.warpAffine(bgr,np.float32([[s,0,ox],[0,s,oy]]),(F,F)),m])
    cv2.imwrite(f'cut-{k}.png',pre); a=pre[:,:,3:]/255.; sheet.append((pre[:,:,:3]*a+np.array([90,170,90])*(1-a)).astype(np.uint8))
json.dump(out,open('trace.json','w'))
sm=[cv2.resize(p,(520,520),interpolation=cv2.INTER_AREA) for p in sheet]; sm+= [np.full((520,520,3),255,np.uint8)]*(16-len(sm))
cv2.imwrite('sheet.png',np.vstack([np.hstack(sm[i:i+4]) for i in range(0,16,4)]))
