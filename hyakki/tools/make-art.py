# 小さな立体モデルからドット絵を描き、../art.js を作る。
# 使い方: pip install numpy pillow && python3 make-art.py（--view で一覧画像 atlas.png、--icons でアイコンも出す）
import sys, os
import numpy as np, json, base64, io, math
from PIL import Image
rng=np.random.default_rng(7)
hexc=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
R={ # ramps, dark to light
 'white':['#3b4a6b','#6b83a8','#a9c3d9','#dcecf0','#ffffff'],
 'black':['#0d1020','#1a2036','#2b3654','#45567c','#6f86ad'],
 'red':['#4a0f26','#8a1a2e','#cc2f36','#f0584a','#ff9a7a'],
 'gold':['#5c2a12','#9c5418','#dc8f24','#ffc94a','#fff2a8'],
 'goldG':['#c9702a','#f09a35','#ffc95a','#ffe89a','#fffbe0'],
 'moth':['#2a1c3a','#4d3458','#7d5a7c','#b48d9d','#e6c9c4'],
 'mothD':['#1a1028','#33203f','#53365a','#7b5575','#a57f92'],
 'cyanG':['#1f8fa8','#38c4cf','#7df0e4','#c6fff2','#ffffff'],
 'pinkG':['#c22f6e','#ee4f8c','#ff8db4','#ffc6d8','#ffffff'],
 'paper':['#a8321f','#dd5526','#ff8a35','#ffc35e','#fff0b0'],
 'koiW':['#5a5f86','#93a0bd','#cad6e0','#f0f5f2','#ffffff'],
 'koiO':['#6e1d1c','#b8371f','#ee6a2a','#ff9f4a','#ffd696'],
 'leaf':['#0d2b2c','#164a3c','#2a7048','#569b56','#9cca72'],
 'petal':['#5e1440','#a3265c','#e04f7c','#ff8fa6','#ffd6d6'],
 'petal2':['#481043','#7f1d58','#bd3a70','#ec6d8c','#ffb3b5'],
 'petal3':['#8a2a55','#d14f78','#ff86a0','#ffbfc4','#fff0ea'],
 'sak':['#5b2a52','#94456f','#cf6f90','#f5a3b4','#ffdcdf'],
 'pine':['#0a2028','#123a38','#1e5745','#3a7a50','#6da262'],
 'bark':['#1c141f','#35232c','#543a3a','#7a5a4c','#a58768'],
 'stone':['#1c2135','#313a52','#4c5870','#6d7b8d','#97a5ac'],
 'teal':['#0a2540','#0f4a66','#14808a','#2cbfa6','#9cf0c8'],
 'crow':['#0a0814','#171328','#2a2444','#4a3f70','#8a7ab8'],
 'brown':['#2a1620','#54302a','#87543a','#b98450','#e8c088'],
 'cream':['#6a5560','#a08a84','#d0bca4','#f0e2c8','#fffdf0'],
 'navy':['#0c1230','#182458','#2a4090','#4a70c8','#96bcf0'],
 'flameG':['#d8341a','#ff6a22','#ffa838','#ffdc70','#fffbd8'],
 'wood':['#2d1020','#5e1a26','#98302c','#cc5238','#ee8a58'],
}
names=list(R)
S=lambda p,c,r:np.linalg.norm(p-np.array(c),axis=1)-r
def E(p,c,r):
    q=(p-np.array(c))/np.array(r);k=np.linalg.norm(q,axis=1);k2=np.linalg.norm(q/np.array(r),axis=1)+1e-9
    return k*(k-1)/k2
def C(p,a,b,r,r2=None):
    a=np.array(a,float);b=np.array(b,float);d=b-a;h=np.clip((p-a)@d/(d@d),0,1);r2=r if r2 is None else r2
    return np.linalg.norm(p-a-h[:,None]*d,axis=1)-(r+(r2-r)*h)
def B(p,c,s,r=.02):
    q=np.abs(p-np.array(c))-np.array(s)+r;return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
def rot(p,ax,a):
    c,s=np.cos(a),np.sin(a);i,j=[(1,2),(2,0),(0,1)][ax];q=p.copy();q[:,i]=c*p[:,i]+s*p[:,j];q[:,j]=-s*p[:,i]+c*p[:,j];return q
class Sc:
    def __init__(s,n):s.d=np.full(n,9.);s.m=np.zeros(n,int)
    def add(s,d,m):
        m=np.full(len(d),names.index(m)) if isinstance(m,str) else m
        k=d<s.d;s.d=np.where(k,d,s.d);s.m=np.where(k,m,s.m)
pick=lambda cond,a,b:np.where(cond,names.index(a),names.index(b))
def render(f,w,h,px,pitch=55,cy=0,out='#0b0d1c',light=(-.45,.8,.45),bias=0,outline=True):
    P=math.radians(pitch);F=np.array([0,-math.sin(P),-math.cos(P)]);U=np.array([0,math.cos(P),-math.sin(P)]);X=np.array([1.,0,0])
    xs=(np.arange(w)+.5-w/2)/px;ys=-(np.arange(h)+.5-h/2)/px+cy
    gx,gy=np.meshgrid(xs,ys);o=gx.reshape(-1,1)*X+gy.reshape(-1,1)*U-F*9
    t=np.zeros(w*h);alive=np.ones(w*h,bool);hit=np.zeros(w*h,bool)
    for _ in range(110):
        i=np.where(alive)[0]
        if not len(i):break
        d=f(o[i]+t[i,None]*F).d;t[i]+=d*.75
        hit[i]=d<.012;alive[i]=(d>=.012)&(t[i]<20)
    p=o+t[:,None]*F;n=np.zeros((w*h,3));i=np.where(hit)[0];img=np.zeros((h*w,4),np.uint8);nm=np.zeros((h*w,4),np.uint8);nm[:]=(128,128,0,255)
    if len(i):
        e=.03;q=p[i];m=f(q).m
        for a in range(3):
            v=np.zeros(3);v[a]=e;n[i,a]=f(q+v).d-f(q-v).d
        n[i]/=np.linalg.norm(n[i],axis=1,keepdims=True)+1e-9
        L=np.array(light);L=L/np.linalg.norm(L);nd=np.clip(n[i]@L,0,1)
        occ=np.clip(f(q+n[i]*.22).d/.22,0,1)
        val=.08+.78*nd*(.45+.55*occ)+.2*occ+.12*np.clip(n[i][:,1],0,1)+bias
        yy,xx=np.divmod(i,w);dith=np.where((xx+yy)%2,.035,-.035)
        lv=np.clip(((val+dith)*5).astype(int),0,4)
        pal=np.array([[hexc(c) for c in R[k]] for k in names],np.uint8)
        img[i,:3]=pal[m,lv];img[i,3]=255
        glow=np.isin(m,[names.index(k) for k in names if k.endswith('G') or k=='paper'])
        nm[i,0]=(n[i]@X*127+128).astype(np.uint8);nm[i,1]=(np.clip(n[i]@U,-1,1)*127+128).astype(np.uint8)
        nm[i,2]=np.where(glow,np.where(m==names.index('paper'),120,215),0)
    img=img.reshape(h,w,4);nm=nm.reshape(h,w,4);nm[...,:2]=((nm[...,:2].astype(int)-128+4)//8*8+128).clip(0,255)
    if outline:
        a=img[...,3]>0;pad=np.pad(a,1);edge=(pad[:-2,1:-1]|pad[2:,1:-1]|pad[1:-1,:-2]|pad[1:-1,2:])&~a
        img[edge]=(*hexc(out),255);nm[edge]=(128,128,10,255) # 10 marks the outline, so the game can recolour it
    return img,nm
# ---- models
def moth(flap,big=False):
    def f(p):
        s=Sc(len(p));q=p.copy();q[:,0]=np.abs(p[:,0])
        s.add(E(p,(0,.05,-.1),(.2,.2,.62)),pick(np.sin(p[:,2]*22)>.2,'moth','mothD'));s.add(S(p,(0,.12,.5),.22),'moth')
        s.add(S(q,(.13,.2,.63),.09),'pinkG')
        s.add(C(q,(.08,.25,.62),(.45,.42,1.05),.05,.035),'gold')
        w=rot(q-np.array([.12,.12,.12]),2,-flap)
        a=rot(w,1,.42);d=E(a,(.72,0,.12),(.82,.055,.44));eye=np.hypot(a[:,0]-.95,a[:,2]-.12)
        m=pick(np.abs(a[:,2]-.12)>.27,'mothD','moth');m=np.where(eye<.2,names.index('black'),m);m=np.where(eye<.12,names.index('cyanG'),m);m=np.where(np.abs(a[:,0]-.5)<.05,names.index('mothD'),m)
        s.add(d,m)
        b=rot(w,1,-.75);d=E(b,(.5,-.04,-.05),(.6,.05,.4));eye=np.hypot(b[:,0]-.62,b[:,2]+.05)
        m=pick(b[:,0]>.85,'mothD','moth');m=np.where(eye<.13,names.index('cyanG' if big else 'gold'),m);s.add(d,m)
        if big:
            s.add(C(b,(.9,-.04,-.1),(1.5,-.1,-.55),.1,.03),'mothD')
            s.add(np.maximum(np.abs(np.hypot(p[:,0],p[:,2]-.5)-.42)-.035,np.abs(p[:,1]-.45)-.035),'goldG')
        return s
    return f
def lantern(sw):
    def f(p):
        p=rot(p,2,sw);s=Sc(len(p))
        rib=np.abs(np.sin(p[:,1]*11))<.22;face=(p[:,2]>0)
        m=np.where(rib,names.index('red'),names.index('paper'))
        e=np.hypot(p[:,0],(p[:,1]-.22));m=np.where(face&(e<.3),names.index('white'),m);m=np.where(face&(np.hypot(p[:,0],p[:,1]-.18)<.14),names.index('black'),m)
        mouth=face&(np.abs(p[:,1]+.32)<.1)&(np.abs(p[:,0])<.42);m=np.where(mouth,names.index('black'),m)
        s.add(E(p,(0,0,0),(.74,.88,.74)),m)
        for y in(.84,-.84):s.add(np.maximum(np.hypot(p[:,0],p[:,2])-.36,np.abs(p[:,1]-y)-.1),'black')
        s.add(E(p,(.05,-.62,.72),(.17,.34,.1)),'red');s.add(C(p,(0,.9,0),(0,1.25,0),.05),'gold')
        return s
    return f
def lotus(op,ro,core=True,scale=1):
    def f(p):
        s=Sc(len(p));ang=np.arctan2(p[:,2],p[:,0]);r=np.hypot(p[:,0],p[:,2])
        for k,(n,ln,wd,ti,mat) in enumerate([(12,1.62,.36,.16+.75*(1-op),'petal2'),(10,1.28,.33,.42+.72*(1-op),'petal'),(7,.92,.29,.8+.45*(1-op),'petal3')]):
            st=2*np.pi/n
            for side in(0,1): # neighbours overlap
                a=ang-ro*st-(k*.5+side*.5)*st*1.0;a=(a+st)%(2*st)-st if side==0 else (a+st)%(2*st)-st
                q=np.stack([r*np.cos(a),p[:,1]+.02*side,r*np.sin(a)],1)
                q=rot(q-np.array([.22,0,0]),2,ti*1.0);u=np.clip(q[:,0]/ln,0,1);q[:,1]-=.28*u*u*ln*.6
                m=np.where((np.abs(q[:,2])<.035)|(u>.86),names.index('petal3' if k<2 else 'petal'),names.index(mat))
                s.add(E(q,(ln/2,0,0),(ln/2,.075,wd*(1 if k else 1.05)))*.8,m)
        if core:
            s.add(E(p,(0,.22,0),(.42,.34,.42)),pick(np.sin(ang*7)*np.sin(r*20)>.45,'gold','goldG'))
        return s
    return f
def tree(seed,mat,rad,hgt,blobs):
    g=np.random.default_rng(seed);c=[]
    for i in range(blobs):
        a=g.uniform(0,6.28);r=rad*math.sqrt(g.uniform(0,1));c.append((r*math.cos(a),hgt+g.uniform(-.45,.75)*(1.2-r/rad),r*math.sin(a),g.uniform(.4,.72)))
    def f(p):
        s=Sc(len(p));nz=.07*np.sin(p[:,0]*17+3*np.sin(p[:,1]*9))*np.sin(p[:,1]*19)*np.sin(p[:,2]*16+1)
        s.add(C(p,(0,-.2,0),(.12,hgt*.5,0),.24,.16),'bark');s.add(C(p,(.12,hgt*.5,0),(-.7,hgt,.2),.14,.08),'bark');s.add(C(p,(.12,hgt*.5,0),(.75,hgt+.1,-.1),.13,.08),'bark')
        d=np.min([S(p,k[:3],k[3]) for k in c],axis=0)+nz*1.4;s.add(d*.8,mat);return s
    return f
def pine(p):
    s=Sc(len(p));s.add(C(p,(0,-.2,0),(0,2.8,0),.17,.06),'bark')
    for i in range(5):
        y=.8+i*.52;r=1.12-i*.19;q=np.hypot(p[:,0],p[:,2]);nz=.09*np.sin(np.arctan2(p[:,2],p[:,0])*9+i)
        s.add((np.maximum(q-(r+nz)*np.clip(1-(p[:,1]-y+.15)/.75,0,1),np.abs(p[:,1]-y-.15)-.36))*.55,'pine')
    return s
def toro(p):
    s=Sc(len(p));r=np.hypot(p[:,0],p[:,2])
    s.add(B(p,(0,.08,0),(.48,.1,.48)),'stone');s.add(np.maximum(r-.17,np.abs(p[:,1]-.6)-.5),'stone');s.add(B(p,(0,1.12,0),(.42,.08,.42)),'stone')
    win=(np.abs(p[:,1]-1.42)<.16)&((np.abs(p[:,0])<.18)|(np.abs(p[:,2])<.18));s.add(B(p,(0,1.42,0),(.31,.26,.31)),pick(win,'paper','stone'))
    y=np.clip((p[:,1]-1.66)/.42,0,1);s.add(np.maximum(np.maximum(np.abs(p[:,0]),np.abs(p[:,2]))-(.68*(1-y)+.08),np.abs(p[:,1]-1.86)-.2)*.6,'stone');s.add(S(p,(0,2.14,0),.13),'stone');return s
def pad(fl):
    def f(p):
        s=Sc(len(p));r=np.hypot(p[:,0],p[:,2]);a=np.arctan2(p[:,2],p[:,0]);cut=np.abs(a-1.1)<.16
        vein=np.abs(np.sin(a*5))<.12
        s.add(np.where(cut,.3,np.maximum(r-.95,np.abs(p[:,1])-.05))*.8,pick(vein|(r>.86),'pine','leaf'))
        if fl:
            g=lotus(.6,0)((p-np.array([.1,.12,-.1]))*2.6);s.add(g.d/2.6,g.m)
        return s
    return f
# ---- yokai. Each model takes a walk phase t (0..1) and whether it is the grown form.
R.update({'bone':['#3a3348','#6d6478','#a89f9c','#ddd5bd','#fffbe8'],'skin':['#6b3a3a','#a8645a','#dd9c80','#f7cba6','#fff0d8'],'moss':['#0f3324','#1d5a35','#3a8a45','#74ba58','#c4e88a'],
 'indigo':['#10143a','#1f2a6a','#35489c','#5b78c8','#a0b8ee'],'plum':['#241030','#47204f','#743a72','#a8629a','#dca2c4'],'straw':['#4a3018','#8a6028','#c49240','#ecc46a','#fff0b0'],
 'blueG':['#2450d8','#3f8cf5','#6cc8ff','#b4f0ff','#ffffff'],'eyeR':['#3a0818','#7a1028','#d02838','#ff6a5a','#ffd0b8'],'steel':['#2a3448','#56687e','#92a8b8','#cfe0e6','#ffffff']})
names[:]=list(R)
sw=lambda t:math.sin(t*2*math.pi)
def eye1(s,p,c,r,look=.0,iris='eyeR'):
    c=np.array(c,float);s.add(S(p,c,r),'white');s.add(S(p,c+np.array([look*r,-.02,r*.62]),r*.56),iris);s.add(S(p,c+np.array([look*r*1.1,-.02,r*.86]),r*.32),'black')
def feet(s,p,t,x=.24,mat='skin',y=0,z=0,r=.11,geta=False):
    for g in(-1,1):
        l=max(0,sw(t)*g)*.28;s.add(C(p,(g*x,.45+y,z),(g*x,.1+l,z+.08),r),mat)
        s.add(E(p,(g*x,.07+l,z+.14),(r*1.35,.08,r*2)),'wood' if geta else mat)
def hop(f,a,yaw=.3):
    def g(p):
        q=p.copy();q[:,1]-=a;return f(rot(q,1,-yaw))
    return g
def chochin(t,big):
    def f(p):
        s=Sc(len(p));q=p.copy();q[:,1]-=1.12;q=rot(q,2,.08*sw(t));m=pick(np.abs(np.sin(q[:,1]*10))<.24,'red','paper')
        s.add(E(q,(0,0,0),(.68,.74,.68)),m)
        for y in(.7,-.7):s.add(np.maximum(np.hypot(q[:,0],q[:,2])-.34,np.abs(q[:,1]-y)-.09),'black')
        if big:
            eye1(s,q,(-.26,.18,.56),.2);eye1(s,q,(.26,.18,.56),.2)
            for g in(-1,1):s.add(C(q,(g*.3,.72,0),(g*.62,1.25,.05),.12,.03),'gold');s.add(C(q,(g*.62,.0,0),(g*1.05,-.25+.2*sw(t)*g,.3),.11,.09),'red')
            s.add(E(q,(0,.95,0),(.2,.36,.2)),'flameG')
        else:eye1(s,q,(0,.18,.56),.25)
        s.add(E(q,(0,-.24,.62),(.34,.13,.1)),'black');s.add(E(q,(.05,-.46,.7),(.14,.3,.08)),'red');feet(s,p,t,.22,'skin');return s
    return f
def karakasa(t,big):
    def f(p):
        s=Sc(len(p));a=np.arctan2(p[:,2],p[:,0]);r=np.hypot(p[:,0],p[:,2]);y=p[:,1]
        rib=np.abs(np.sin(a*5))<.2;band=np.abs(y-1.0)<.09
        m=np.where(band,names.index('cream'),np.where(rib,names.index('straw'),names.index('plum' if not big else 'wood')))
        s.add(np.maximum(r-(.12+.62*np.clip((2.15-y)/1.55,0,1)+.03*np.abs(np.cos(a*5))),np.abs(y-1.38)-.78)*.75,m);s.add(C(p,(0,2.1,0),(0,2.4,0),.07),'straw')
        eye1(s,p,(0,1.32,.42),.27 if not big else .33,iris='gold');s.add(E(p,(0,.86,.58),(.3,.09,.12)),'black');s.add(E(p,(.05,.62,.68),(.13,.3,.08)),'red')
        s.add(C(p,(0,.7,0),(0,.16,.02),.13,.1),'skin');s.add(B(p,(0,.07,.08),(.2,.06,.3)),'wood')
        for g in(-1,1):s.add(C(p,(g*.5,1.1,.1),(g*(.9+.1*sw(t)),1.25+.2*sw(t)*g,.3),.08,.07),'skin')
        if big:
            k=np.clip((3.0-y)/.75,0,1);s.add(np.maximum(np.abs(r-1.35*k)-.07-.05*k,np.abs(y-2.62)-.38)*.6,pick(np.abs(np.sin(a*6))<.18,'straw','red'));s.add(C(p,(0,2.2,0),(0,3.05,0),.06),'straw')
        return s
    return hop(f,.22*abs(sw(t)))
def fox(t,big):
    def f(p):
        s=Sc(len(p));k=.1*sw(t);m='white' if big else 'koiO'
        s.add(E(p,(0,.78,-.1),(.34,.36,.72)),m);s.add(E(p,(0,.66,.4),(.27,.3,.26)),'white')
        s.add(E(p,(0,1.28,.62),(.36,.33,.34)),m);s.add(E(p,(0,1.16,.95),(.17,.14,.26)),'white');s.add(S(p,(0,1.22,1.2),.07),'black')
        a=p.copy();a[:,0]=np.abs(p[:,0]);s.add(C(a,(.2,1.48,.55),(.31,1.95,.5),.15,.03),m);s.add(C(a,(.21,1.52,.62),(.29,1.82,.58),.07,.02),'red');s.add(E(a,(.17,1.36,.9),(.075,.05,.06)),'goldG' if big else 'black')
        if big:s.add(E(p,(0,1.5,.9),(.05,.13,.05)),'red');s.add(E(a,(.27,1.2,.84),(.06,.03,.1)),'red')
        for g in(-1,1):
            for z,ph in((.38,1),(-.52,-1)):s.add(C(p,(g*.2,.6,z),(g*.2,.08,z+.3*sw(t)*g*ph),.1,.08),m if big else 'black')
        n=9 if big else 1
        for i in range(n):
            q=(i-(n-1)/2)*.33;b=np.array([math.sin(q)*1.05+k*(1 if n==1 else .6),1.55+math.cos(q)*.55 if big else 1.35,-1.0-.15*math.cos(q)]);c=np.array([math.sin(q)*1.55+k,1.75+math.cos(q)*1.0 if big else 1.75,-1.0])
            s.add(C(p,(0,.85,-.7),b,.1,.2),m);s.add(C(p,b,c,.21,.07),'flameG' if big else 'white')
        return s
    return hop(f,0,.62)
def kappa(t,big):
    def f(p):
        s=Sc(len(p));w=1.25 if big else 1
        s.add(E(p,(0,.78,0),(.44*w,.5,.38*w)),'moss');s.add(E(p,(0,.74,.2),(.32*w,.38,.26*w)),'straw');s.add(E(p,(0,.82,-.26),(.5*w,.52,.28)),pick(np.sin(p[:,0]*9)*np.sin(p[:,1]*9)>.1,'brown','moss'))
        s.add(E(p,(0,1.5,.05),(.44,.38,.4)),'moss');s.add(E(p,(0,1.42,.44),(.24,.11,.2)),'gold')
        r=np.hypot(p[:,0],p[:,2]-.05);s.add(np.maximum(r-.46+.05*np.sin(np.arctan2(p[:,2],p[:,0])*9),np.abs(p[:,1]-1.74)-.11)*.8,'black');s.add(np.maximum(r-.29,np.abs(p[:,1]-1.86)-.05),'cyanG')
        a=p.copy();a[:,0]=np.abs(p[:,0]);s.add(S(a,(.18,1.58,.36),.1),'white');s.add(S(a,(.18,1.58,.45),.055),'black')
        for g in(-1,1):s.add(C(p,(g*.42*w,.98,.05),(g*.72*w,.7+.22*sw(t)*g,.36),.11,.12),'moss')
        feet(s,p,t,.22*w,'moss',r=.12)
        if big:s.add(np.maximum(np.abs(p[:,1]-.52)-.1,np.hypot(p[:,0]/1.35,p[:,2]/1.2)-.42),'red');s.add(E(p,(0,.34,.42),(.13,.22,.06)),'red')
        return s
    return hop(f,.05*abs(sw(t)))
def onibi(t,big):
    def f(p):
        s=Sc(len(p));q=p.copy();q[:,1]-=1.0;a=np.arctan2(q[:,2],q[:,0]);tw=.1*np.sin(q[:,1]*6+t*6.28);q[:,0]+=tw*np.clip(q[:,1],0,2)
        m='blueG' if not big else 'flameG'
        s.add(S(q,(0,0,0),.52),m);s.add(C(q,(0,.2,0),(0,1.15,0),.42,.04),m)
        for g,h in((-.34,.8),(.36,.65)):s.add(C(q,(g*.7,.1,0),(g*1.25,h,0),.22,.03),m)
        x=q.copy();x[:,0]=np.abs(q[:,0])
        if big:s.add(E(q,(0,.02,.3),(.42,.4,.36)),'bone');s.add(E(q,(0,-.36,.4),(.25,.16,.22)),'bone');s.add(E(x,(.17,.06,.62),(.12,.13,.1)),'black');s.add(E(q,(0,-.14,.66),(.05,.07,.05)),'black');s.add(E(q,(0,-.35,.6),(.18,.035,.06)),'black')
        else:s.add(E(x,(.18,.06,.46),(.09,.13,.08)),'black');s.add(E(q,(0,-.2,.48),(.1,.06,.06)),'black')
        return s
    return hop(f,.12*sw(t))
def hitotsu(t,big):
    def f(p):
        s=Sc(len(p));r=np.hypot(p[:,0],p[:,2]);y=p[:,1];k='indigo' if not big else 'plum'
        s.add(np.maximum(r-(.24+.34*np.clip((1.25-y)/1.0,0,1)),np.abs(y-.72)-.52)*.8,pick(np.abs(y-.72)<.08,'red',k))
        for g in(-1,1):s.add(C(p,(g*.3,1.05,.05),(g*.6,.72+.12*sw(t)*g,.3),.14,.17),k);s.add(S(p,(g*.63,.66+.12*sw(t)*g,.36),.1),'skin')
        s.add(E(p,(0,1.62,0),(.5,.46,.46)),'skin');eye1(s,p,(0,1.66,.34),.24 if not big else .2,iris='cyanG')
        if big:
            for g in(-1,1):eye1(s,p,(g*.32,1.86,.24),.13,iris='cyanG');s.add(C(p,(g*.22,2.0,0),(g*.34,2.4,.05),.11,.02),'bone')
            s.add(E(p,(0,1.36,.4),(.26,.09,.08)),'black');s.add(np.maximum(np.abs(np.hypot(p[:,0],p[:,2]-.05)-.46)-.07,np.abs(y-1.15+.12*p[:,2])-.07),pick(np.sin(np.arctan2(p[:,2],p[:,0])*12)>0,'wood','gold'))
        else:s.add(E(p,(.02,1.38,.42),(.12,.05,.05)),'red')
        feet(s,p,t,.18,'skin',y=-.2,geta=True);return s
    return hop(f,.04*abs(sw(t)))
def itachi(t,big):
    def f(p):
        s=Sc(len(p));m='brown' if not big else 'steel';b=.12*sw(t)
        s.add(C(p,(0,.45,-.55),(b*.5,.95,.0),.24,.26),m);s.add(C(p,(b*.5,.95,0),(b,1.45,.25),.25,.2),m);s.add(C(p,(b*.4,.8,.18),(b,1.35,.42),.15,.13),'cream')
        s.add(E(p,(b,1.66,.4),(.28,.24,.32)),m);s.add(E(p,(b,1.58,.66),(.13,.1,.15)),'cream');s.add(S(p,(b,1.63,.8),.05),'black')
        a=p.copy();a[:,0]=np.abs(p[:,0]-b);s.add(S(a,(.2,1.86,.32),.1),m);s.add(S(a,(.13,1.72,.64),.055),'eyeR' if not big else 'cyanG')
        s.add(C(p,(0,.4,-.6),(-b*3,.95,-1.25),.2,.1),m)
        for g in(-1,1):
            h=np.array([g*.62+b,1.2+.15*sw(t)*g,.4]);s.add(C(p,(g*.2+b*.7,1.2,.2),h,.1,.08),m)
            q=p-h;rr=np.hypot(q[:,0]-g*.05,q[:,1]-.02);L=.62 if not big else .85
            s.add(np.maximum(np.maximum(np.abs(rr-L*.62)-.09*np.clip(1.3-np.abs(q[:,1]+.1)*1.2,.2,1.3),np.abs(q[:,2])-.05),-q[:,0]*g-.02),'steel' if not big else 'cyanG')
        for g in(-1,1):s.add(C(p,(g*.16,.4,-.4),(g*.2,.08,-.35+.25*sw(t)*g),.11,.09),m)
        if big:s.add(np.maximum(np.abs(np.hypot(p[:,0],p[:,2])-.8)-.05,np.abs(p[:,1]-.35-.15*np.sin(np.arctan2(p[:,2],p[:,0])*2+t*6.28))-.05)*.7,'cyanG')
        return s
    return hop(f,.1*abs(sw(t)),.45)
def tanuki(t,big):
    def f(p):
        s=Sc(len(p));w=1.2 if big else 1
        s.add(E(p,(0,.82,0),(.56*w,.6*w,.5*w)),'brown');s.add(E(p,(0,.76,.2),(.44*w,.46*w,.4*w)),'cream');s.add(S(p,(0,.68,.6*w),.045),'black')
        y=1.55+.12*(w-1)*5;s.add(E(p,(0,y,.08),(.42,.36,.38)),'brown');a=p.copy();a[:,0]=np.abs(p[:,0])
        s.add(E(a,(.19,y+.03,.38),(.15,.1,.1)),'black');s.add(S(a,(.17,y+.05,.47),.06),'white');s.add(E(p,(0,y-.13,.44),(.17,.12,.17)),'cream');s.add(S(p,(0,y-.06,.62),.06),'black');s.add(S(a,(.33,y+.28,.0),.13),'brown')
        if big:r=np.hypot(p[:,0],p[:,2]-.05);s.add(np.maximum(r-.75*np.clip((y+.75-p[:,1])/.42,0,1),np.abs(p[:,1]-y-.48)-.2)*.7,pick(np.sin(r*22)>.2,'straw','gold'));s.add(E(p,(.75,.9,.3),(.2,.3,.2)),'steel');s.add(C(p,(.75,1.15,.3),(.75,1.4,.3),.08),'steel')
        else:s.add(E(rot(p-np.array([0,y+.42,.1]),2,.4),(0,0,0),(.24,.035,.15)),'leaf')
        for g in(-1,1):s.add(C(p,(g*.5*w,1.0,.1),(g*.44*w,.8+.2*sw(t)*g,.56*w),.12,.11),'brown')
        s.add(C(p,(0,.5,-.4),(.45,.75,-.75),.2,.22),pick(np.sin(p[:,0]*12)>0,'black','brown'));feet(s,p,t,.27*w,'black',r=.13);return s
    return hop(f,.06*abs(sw(t)))
def child(t,yaw):
    def f(p):
        p=rot(p,1,-yaw);s=Sc(len(p));r=np.hypot(p[:,0],p[:,2]);y=p[:,1]
        pat=np.sin(p[:,0]*9+y*4)*np.sin(y*9)>.62
        s.add(np.maximum(r-(.2+.36*np.clip((1.2-y)/.9,0,1)),np.abs(y-.72)-.5)*.8,np.where(np.abs(y-.82)<.1,names.index('gold'),np.where(pat,names.index('white'),names.index('red'))));s.add(E(p,(0,.86,-.32),(.24,.17,.1)),'gold')
        s.add(E(p,(0,1.58,0),(.42,.4,.4)),'skin');s.add(E(p,(0,1.68,-.08),(.47,.42,.43))+np.where((p[:,2]>.2)&(y<1.72),.25,0),'black');a=p.copy();a[:,0]=np.abs(p[:,0]);s.add(C(a,(.4,1.6,.02),(.43,1.28,.04),.12,.09),'black')
        s.add(E(a,(.15,1.55,.37),(.055,.075,.05)),'black');s.add(E(p,(.36,1.86,.08),(.13,.25,.27)),'white');s.add(C(p,(.44,2.02,.2),(.48,2.2,.22),.07,.02),'white');s.add(C(p,(.44,2.02,-.05),(.48,2.2,-.05),.07,.02),'white');s.add(E(p,(.5,1.86,.2),(.03,.03,.09)),'red')
        s.add(C(p,(-.32,1.05,.05),(-.58,.92,.35),.12,.14),'red');s.add(S(p,(-.6,.9,.42),.09),'skin');s.add(C(p,(-.6,.65,.4),(-.72,1.95,.62),.035),'brown');s.add(C(p,(-.72,1.95,.62),(-.74,1.8,.95),.03),'brown')
        q=p-np.array([-.74,1.42+.03*sw(t),.95]);s.add(E(q,(0,0,0),(.2,.26,.2)),pick(np.abs(np.sin(q[:,1]*20))<.25,'red','paper'));s.add(np.maximum(np.hypot(q[:,0],q[:,2])-.12,np.abs(np.abs(q[:,1])-.26)-.035),'black')
        s.add(C(p,(.32,1.05,.05),(.5,.75+.12*sw(t),.22),.12,.14),'red');feet(s,p,t,.15,'skin',y=-.22,geta=True,r=.09);return s
    return f
def wheel(t):
    def f(p):
        q=p.copy();q[:,1]-=1.9;s=Sc(len(p));q=rot(q,1,-.35);r=np.hypot(q[:,0],q[:,1]);a=np.arctan2(q[:,1],q[:,0])+t*math.pi/4
        s.add(np.hypot(r-1.42,q[:,2])-.17,pick(np.sin(a*16)>.6,'gold','bark'));s.add(np.hypot(r-1.05,q[:,2])-.08,'wood')
        k=(a%(math.pi/4))-math.pi/8;s.add(np.maximum(np.maximum(np.abs(np.sin(k)*r)-.07,np.abs(q[:,2])-.07),r-1.4),'bark')
        b=((a*1.5)%(math.pi/5))-math.pi/10;fl=1.62+.42*np.clip(np.cos(b*10),0,1)*(.7+.3*np.sin(a*3+t*9));s.add(np.maximum(np.maximum(r-fl,1.45-r),np.abs(q[:,2]+.05)-.09)*.6,pick(r<1.75,'goldG','flameG'))
        s.add(E(q,(0,0,.12),(.86,.84,.42)),'eyeR');x=q.copy();x[:,0]=np.abs(q[:,0])
        for g in(-1,1):eye1(s,q,(g*.32,.2,.5),.19,iris='gold')
        s.add(C(x,(.12,.44,.5),(.58,.62,.36),.09,.05),'black');s.add(E(q,(0,.0,.62),(.17,.2,.14)),'eyeR');s.add(E(q,(0,-.4,.5),(.42,.2,.12)),'black');s.add(B(q,(0,-.32,.56),(.3,.06,.08)),'bone');s.add(C(x,(.2,-.18,.6),(.75,-.45,.4),.08,.03),'black');return s
    return f
def gasha(t):
    j=[0,.16,.3][t]
    def f(p):
        s=Sc(len(p));x=p.copy();x[:,0]=np.abs(p[:,0])
        s.add(E(p,(0,3.9,.35),(1.15,1.05,1.05)),'bone');s.add(E(p,(0,3.25,.75),(.72,.42,.6)),'bone');s.add(E(x,(.68,3.45,.7),(.3,.24,.35)),'bone')
        s.add(E(x,(.46,3.86,1.22),(.33,.34,.3)),'black');s.add(S(x,(.46,3.84,1.36),.13),'pinkG');s.add(E(p,(0,3.42,1.32),(.13,.2,.14)),'black')
        q=p-np.array([0,-j,0]);s.add(E(q,(0,2.78,.75),(.62,.26,.55)),'bone')
        th=np.abs(np.sin(p[:,0]*11))>.35;s.add(np.maximum(E(p,(0,2.98,.95),(.55,.14,.42)),-.01),pick(th,'white','black'));
        s.add(E(p,(0,2.9-j*.5,.8),(.5,.12+j*.5,.42)),'black')
        for i in range(5):s.add(S(p,(0,2.35-i*.42,-.1),.2),'bone')
        for i in range(4):
            y=2.15-i*.42;w=1.05-i*.1;rr=np.hypot(p[:,0]/w,(p[:,2]-.15)/.75);s.add(np.maximum(np.hypot((rr-1)*.7,p[:,1]-y+.22*np.abs(p[:,0]))-.085,-(np.abs(p[:,0])-.1))*.7,'bone')
        for g in(-1,1):
            l=.25*(j*3-.4)*g;el=np.array([g*2.05,1.9+l*.4,.35]);ha=np.array([g*2.3,.55+max(0,l)*2,1.35]);s.add(S(p,(g*1.15,2.4,0),.27),'bone');s.add(C(p,(g*1.15,2.4,0),el,.15,.12),'bone');s.add(S(p,el,.2),'bone');s.add(C(p,el,ha,.13,.12),'bone');s.add(E(p,ha,(.36,.22,.34)),'bone')
            for i in range(4):b=ha+np.array([(i-1.5)*.24,-.18,.42]);s.add(C(p,ha+np.array([(i-1.5)*.18,0,.2]),b,.09,.08),'bone');s.add(C(p,b,b+np.array([0,-.32,.12]),.08,.03),'bone')
        s.add(E(p,(0,.35,-.1),(1.7,.5,.9)),'plum');return s
    return f
# ---- town pieces
def kago(p): # stacked barrels
    s=Sc(len(p))
    for x,y in((-.42,.4),(.42,.4),(0,1.14)):
        r=np.hypot(p[:,0]-x,p[:,2]);s.add(np.maximum(r-(.4+.04*np.cos((p[:,1]-y)*4)),np.abs(p[:,1]-y)-.36),pick(np.abs(np.abs(p[:,1]-y)-.2)<.05,'gold','brown'));s.add(np.maximum(r-.3,np.abs(p[:,1]-y-.37)-.03),'cream')
    return s
def banner(col):
    def f(p):
        s=Sc(len(p));s.add(C(p,(0,0,0),(0,3.1,0),.05),'bark');s.add(C(p,(0,3.0,0),(.62,3.0,0),.04),'bark');q=p[:,2]-.06*np.sin(p[:,1]*3);s.add(np.maximum(np.maximum(np.abs(p[:,0]-.34)-.27,np.abs(p[:,1]-1.9)-1.05),np.abs(q)-.03),pick(np.abs(np.sin(p[:,1]*5.2))*np.clip(.3-np.abs(p[:,0]-.34),0,1)>.14,'white',col));return s
    return f
def willow(p):
    s=Sc(len(p));s.add(C(p,(0,-.1,0),(.15,2.4,0),.24,.16),'bark');g=np.random.default_rng(4)
    s.add(E(p,(.1,2.75,0),(1.05,.5,.8))+.06*np.sin(p[:,0]*14)*np.sin(p[:,2]*13),'moss')
    for i in range(26):
        a=i*2.4;r=.55+.75*g.random();x,z=r*math.cos(a),r*math.sin(a)*.8;s.add(C(p,(x,2.7,z),(x*1.25,1.0+g.random()*.9,z*1.2),.13,.05),'moss')
    return s

# ---- eight more yokai
def fl(f,a,yaw=.3): # floating or hopping, turned a little
    return hop(f,a,yaw)
def azuki(t,big):
    def f(p):
        s=Sc(len(p));k='straw' if not big else 'plum';b=.06*sw(t);r=np.hypot(p[:,0],p[:,2]);y=p[:,1]
        s.add(np.maximum(r-(.22+.36*np.clip((1.15-y)/.95,0,1)),np.abs(y-.62)-.52)*.8,k);s.add(E(p,(0,1.42+b,.1),(.4,.36,.38)),'skin')
        x=p.copy();x[:,0]=np.abs(p[:,0]);s.add(S(x,(.17,1.5+b,.4),.12),'white');s.add(S(x,(.17,1.5+b,.5),.06),'black');s.add(E(p,(0,1.28+b,.44),(.2,.05,.07)),'black')
        s.add(E(x,(.36,1.4+b,-.02),(.14,.2,.2)),'white')
        if big:s.add(E(p,(0,1.74,-.12),(.36,.24,.32)),'white');s.add(S(p,(0,1.98,-.2),.17),'white');s.add(C(p,(-.3,2.0,-.15),(.3,2.0,-.15),.03),'gold')
        w=.62 if big else .5;q=p-np.array([0,.52,.62]);rr=np.hypot(q[:,0],q[:,2]);s.add(np.maximum(rr-w,np.abs(q[:,1])-.2)*.9,pick(np.abs(q[:,1])<.05,'gold','wood'));s.add(np.maximum(rr-w+.08,np.abs(q[:,1]-.2)-.05)+.03*np.sin(p[:,0]*22)*np.sin(p[:,2]*22),'eyeR')
        for g in(-1,1):s.add(C(p,(g*.34,1.0,.05),(g*.3,.8+.12*sw(t+.25*g),.6),.11,.1),k);s.add(S(p,(g*.3,.8+.12*sw(t+.25*g),.66),.1),'skin')
        feet(s,p,t,.26,'skin',y=-.25);return s
    return fl(f,0)
def kotsu(t,big):
    def f(p):
        s=Sc(len(p));y=p[:,1];r=np.hypot(p[:,0]-.1*np.sin(y*3+t*6.28)*np.clip(1-y,0,1),p[:,2]);s.add(np.maximum(r-(.05+.42*np.clip((y+.1)/1.1,0,1)),np.abs(y-.6)-.66)*.7,pick(np.abs(np.sin(np.arctan2(p[:,2],p[:,0])*5))<.2,'steel','white'))
        s.add(E(p,(0,1.62,.05),(.4,.4,.4)),'bone');s.add(E(p,(0,1.34,.16),(.24,.17,.24)),'bone');x=p.copy();x[:,0]=np.abs(p[:,0]);s.add(E(x,(.16,1.64,.38),(.12,.13,.1)),'black');s.add(E(p,(0,1.48,.46),(.05,.07,.05)),'black');s.add(E(p,(0,1.32,.38),(.17,.03,.05)),'black')
        if big:s.add(S(x,(.16,1.62,.42),.06),'cyanG')
        for i in range(5):a=2.2+i*.47;s.add(C(p,(math.cos(a)*.3,1.86,-.12+.1*math.sin(a)),(math.cos(a)*.62,.75+.1*sw(t+i*.2),-.32),.14,.03),'black')
        s.add(E(p,(0,1.8,-.12),(.42,.32,.36)),'black')
        for g in(-1,1):
            h=np.array([g*.92,1.5+.2*sw(t)*g,.4]);s.add(C(p,(g*.34,1.05,.05),(g*.72,1.02,.24),.07),'bone');s.add(C(p,(g*.72,1.02,.24),h,.06),'bone');s.add(E(p,h,(.12,.12,.1)),'bone')
            if big:s.add(C(p,h+np.array([-.06,-.4,0]),h+np.array([.1,.55,.05]),.075),'bone');s.add(S(p,h+np.array([.1,.6,.05]),.13),'bone')
        if big:
            for i in range(4):yy=1.0-i*.17;rr=np.hypot(p[:,0]/.42,p[:,2]/.36);s.add(np.maximum(np.hypot((rr-1)*.38,p[:,1]-yy)-.045,.05-np.abs(p[:,0]))*.8,'bone')
        return s
    return fl(f,.18+.08*sw(t))
def rokuro(t,big):
    def f(p):
        s=Sc(len(p));k='red' if not big else 'plum';r=np.hypot(p[:,0],p[:,2]);y=p[:,1];pat=np.sin(p[:,0]*8+y*5)*np.sin(y*8)>.6
        s.add(np.maximum(r-(.2+.36*np.clip((1.2-y)/1.0,0,1)),np.abs(y-.66)-.58)*.8,np.where(np.abs(y-.8)<.11,names.index('gold'),np.where(pat,names.index('white'),names.index(k))))
        for g in(-1,1):s.add(C(p,(g*.24,1.05,.05),(g*.46,.72,.3),.13,.16),k)
        w=.2*sw(t);P=[(0,1.2,0),(.34,1.55,.05),(.22+w*.4,1.95,.1),(-.3+w*.6,2.2,.12),(-.36+w,2.62,.2)] if not big else [(0,1.2,0),(.55,1.5,0),(.62+w*.3,2.05,0),(.05,2.35,.1),(-.62+w*.4,2.25,.15),(-.75+w*.6,2.8,.2),(-.2+w,3.1,.3)]
        for a,b in zip(P,P[1:]):s.add(C(p,a,b,.115,.105),'skin')
        h=np.array(P[-1])+np.array([0,.25,.08]);q=p-h;s.add(E(q,(0,0,0),(.32,.32,.3)),'skin');s.add(E(q,(0,.1,-.09),(.37,.33,.33))+np.where((q[:,2]>.12)&(q[:,1]<.12),.25,0),'black');s.add(S(q,(0,.44,-.1),.17),'black');s.add(C(q,(-.34,.42,-.05),(.34,.5,-.05),.03),'gold')
        x=q.copy();x[:,0]=np.abs(q[:,0]);s.add(E(x,(.12,.02,.27),(.055,.03,.04)),'black' if not big else 'eyeR');s.add(E(q,(0,-.13,.28),(.07,.04,.04)),'red')
        if big:s.add(S(x,(.36,.46,-.05),.08),'pinkG')
        feet(s,p,t,.15,'skin',y=-.24,geta=True,r=.09);return s
    return fl(f,0)
def tsurube(t,big):
    def f(p):
        s=Sc(len(p));q=p.copy();q[:,1]-=1.05;q=rot(q,2,.1*sw(t));k='eyeR' if not big else 'lacq';x=q.copy();x[:,0]=np.abs(q[:,0])
        s.add(E(q,(0,0,0),(.66,.62,.6)),k);s.add(E(q,(0,.3,-.12),(.66,.46,.55))+np.where((q[:,2]>.2)&(q[:,1]<.34),.25,0),'black')
        for i in range(7):a=i*.9-.4;s.add(C(q,(math.cos(a)*.4,.5,math.sin(a)*.3-.1),(math.cos(a)*.62,.98+.12*math.sin(t*6.28+i),math.sin(a)*.4-.1),.17,.02),'flameG' if big else 'black')
        for g in(-1,1):eye1(s,q,(g*.25,.1,.44),.17 if not big else .2,iris='gold')
        s.add(C(x,(.1,.3,.55),(.42,.4,.42),.07,.04),'black');s.add(E(q,(0,-.05,.6),(.13,.14,.13)),k);s.add(E(q,(0,-.3,.46),(.4,.17,.14)),'black')
        for i in range(-2,3):s.add(C(q,(i*.13,-.2,.56),(i*.13,-.31,.58),.06,.03),'bone')
        for i in range(5):a=-.5-i*.53;s.add(C(q,(math.cos(a)*.42,math.sin(a)*.42,.22),(math.cos(a)*.6,math.sin(a)*.74,.24),.13,.02),'black' if not big else 'flameG')
        s.add(C(p,(0,1.6,-.05),(0,2.5,-.05),.06),'straw')
        return s
    return fl(f,.1*sw(t),.15)
def raiju(t,big):
    def f(p):
        s=Sc(len(p));m='steel' if not big else 'brown'
        s.add(E(p,(0,.78,-.1),(.36,.36,.74)),m);s.add(E(p,(0,.66,.38),(.28,.3,.28)),'white' if not big else 'cream');s.add(E(p,(0,1.26,.62),(.37,.33,.34)),m if not big else 'eyeR')
        a=p.copy();a[:,0]=np.abs(p[:,0])
        if not big:
            s.add(E(p,(0,1.14,.95),(.17,.14,.22)),'white');s.add(S(p,(0,1.2,1.15),.065),'black');s.add(C(a,(.2,1.46,.55),(.42,1.86,.4),.14,.02),m);s.add(E(a,(.17,1.34,.9),(.07,.055,.06)),'goldG')
        else:
            s.add(E(p,(0,1.2,.86),(.26,.24,.16)),'skin');s.add(E(p,(0,1.06,1.0),(.17,.05,.05)),'black');s.add(E(p,(0,1.42,.5),(.5,.36,.34)),'cream');s.add(E(a,(.13,1.32,1.0),(.07,.06,.06)),'goldG')
        for i in range(6 if not big else 7):
            z=.45-i*.24;h=.5+.14*math.sin(t*6.28+i*1.7);s.add(C(p,(0,1.05,z),(.12*(-1)**i,1.05+h*.55,z-.1),.12,.07),'goldG');s.add(C(p,(.12*(-1)**i,1.05+h*.55,z-.1),(-.08*(-1)**i,1.05+h,z-.18),.075,.015),'goldG')
        st=pick(np.sin(p[:,1]*17)>0,'gold','black') if big else m
        for g in(-1,1):
            for z,ph in((.38,1),(-.52,-1)):s.add(C(p,(g*.22,.6,z),(g*.23,.08,z+.3*sw(t)*g*ph),.12,.1),st)
        if big:
            P=[(0,.9,-.8),(.2,1.3,-1.15),(-.15,1.75,-1.1),(.15,2.15,-.95+.1*sw(t))]
            for u,v in zip(P,P[1:]):s.add(C(p,u,v,.12,.11),'moss')
            s.add(E(p,(.18,2.25,-.85+.1*sw(t)),(.17,.13,.24)),'moss')
        else:s.add(C(p,(0,.85,-.7),(.25,1.25,-1.1),.1,.12),m);s.add(C(p,(.25,1.25,-1.1),(-.05,1.55,-1.1),.13,.08),'goldG');s.add(C(p,(-.05,1.55,-1.1),(.25,1.95,-1.15),.09,.01),'goldG')
        return s
    return hop(f,.06*abs(sw(t)),.62)
def yukion(t,big):
    def f(p):
        s=Sc(len(p));y=p[:,1];r=np.hypot(p[:,0]-.08*np.sin(y*3+t*6.28)*np.clip(.9-y,0,1),p[:,2])
        s.add(np.maximum(r-(.2+.4*np.clip((1.2-y)/1.05,0,1)**.8),np.abs(y-.66)-.56)*.75,np.where(np.abs(y-.86)<.09,names.index('aqua'),np.where(y<.3,names.index('aqua'),names.index('white'))))
        for g in(-1,1):s.add(C(p,(g*.24,1.08,.05),(g*.6,.95+.1*sw(t)*g,.36),.12,.2),'white');s.add(S(p,(g*.64,.95+.1*sw(t)*g,.44),.09),'white')
        s.add(E(p,(0,1.55,.02),(.36,.37,.35)),'white');s.add(E(p,(0,1.64,-.08),(.42,.4,.39))+np.where((p[:,2]>.18)&(y<1.7),.25,0),'black' if not big else 'steel')
        a=p.copy();a[:,0]=np.abs(p[:,0]);s.add(C(a,(.35,1.6,-.02),(.42,.8,-.1),.13,.05),'black' if not big else 'steel');s.add(C(p,(0,1.6,-.3),(0,.5,-.42),.3,.12),'black' if not big else 'steel')
        s.add(E(a,(.13,1.53,.33),(.055,.035,.04)),'blueG');s.add(E(p,(0,1.38,.34),(.06,.035,.04)),'red')
        for i in range(5 if big else 3):
            b=i*(6.283/(5 if big else 3))+t*1.57*(1 if big else 2);c=np.array([math.cos(b)*(.95 if big else .8),.95+.25*math.sin(b*2),math.sin(b)*.7]);s.add(E(p,c,(.09,.2,.09)),'cyanG')
        if big:
            for i in range(5):b=.5+i*.54;s.add(C(p,(math.cos(b)*.32,1.82,.1),(math.cos(b)*.62,2.1+.36*math.sin(b),.05),.09,.01),'cyanG')
        return s
    return fl(f,.16+.06*sw(t))
def kumo(t,big):
    def f(p):
        s=Sc(len(p));ab=np.sin(p[:,2]*9+np.abs(p[:,0])*3)>.35
        s.add(E(p,(0,.72,-.55),(.6,.5,.62)),pick(ab,'gold' if not big else 'eyeR','lacq'));s.add(E(p,(0,.62,.12),(.32,.28,.34)),'lacq')
        for g in(-1,1):
            for i in range(4):
                a=.75-i*.5;l=.14*math.sin(t*6.28+i*1.6+(g>0)*3.1);k=np.array([g*(.75+.08*i),1.12+l,.1+a*.7-.2]);s.add(C(p,(g*.25,.62,.1-.12*i),k,.08,.065),'lacq');s.add(C(p,k,(g*(1.2+.04*i),.04+max(0,l),.15+a*1.25-.25),.065,.03),'gold' if big else 'lacq')
        r=np.hypot(p[:,0],p[:,2]-.18);y=p[:,1];s.add(np.maximum(r-(.17+.17*np.clip((1.4-y)/.6,0,1)),np.abs(y-1.1)-.36)*.8,pick(np.abs(y-1.0)<.07,'gold','red' if not big else 'plum'))
        for g in(-1,1):s.add(C(p,(g*.2,1.32,.2),(g*.5,1.1+.08*sw(t)*g,.5),.1,.12),'red' if not big else 'plum');s.add(S(p,(g*.53,1.1+.08*sw(t)*g,.56),.08),'skin')
        s.add(E(p,(0,1.72,.2),(.3,.31,.29)),'skin');s.add(E(p,(0,1.8,.12),(.35,.34,.33))+np.where((p[:,2]>.32)&(y<1.84),.25,0),'black');s.add(C(p,(0,1.75,-.05),(0,1.0,-.2),.26,.1),'black')
        a=p.copy();a[:,0]=np.abs(p[:,0]);s.add(E(a,(.11,1.71,.46),(.05,.03,.04)),'eyeR');s.add(E(p,(0,1.58,.47),(.06,.03,.04)),'red')
        if big:
            s.add(S(a,(.07,1.9,.44),.045),'crimG' if 'crimG' in R else 'goldG');s.add(S(a,(.18,1.86,.4),.04),'goldG');s.add(C(a,(.2,2.05,.1),(.4,2.5,.05),.05,.015),'gold')
        return s
    return fl(f,0,.35)
def nuri(t,big):
    def f(p):
        s=Sc(len(p));w,h,y0=(.78,.78,1.05) if not big else (.95,.98,1.25);q=rot(p,2,.07*sw(t));cr=np.minimum(np.abs(np.sin(q[:,0]*2.6+np.sin(q[:,1]*3.1)*1.4)),np.abs(np.sin(q[:,1]*2.7+np.sin(q[:,0]*4)*.8)))<.07
        s.add(B(q,(0,y0,0),(w,h,.27),.08),pick(cr,'black','stone'));s.add(np.maximum(B(q,(0,y0+h-.05,0),(w+.03,.12,.31),.05)-.03*np.sin(q[:,0]*11),-9),'moss' if big else 'stone')
        for g in(-1,1):eye1(s,q,(g*.3,y0+.24,.26),.17 if not big else .2,iris='gold' if not big else 'eyeR')
        s.add(E(q,(0,y0-.24,.3),(.34 if not big else .46,.09 if not big else .17,.08)),'black')
        if big:
            for g in(-1,1):s.add(C(q,(g*.3,y0-.34,.36),(g*.33,y0-.05,.42),.07,.02),'bone')
            s.add(E(q,(-.6,y0+.5,.28),(.24,.16,.05)),'moss');s.add(E(q,(.62,y0-.5,.28),(.2,.24,.05)),'moss')
        for g in(-1,1):s.add(C(p,(g*w,y0-.1,.05),(g*(w+.3),y0-.45+.18*sw(t)*g,.3),.13,.15),'stone')
        feet(s,p,t,.36,'stone',y=-.12,r=.16);return s
    return fl(f,.05*abs(sw(t)),.28)
# ---- the vanguard
def koma(t,big):
    def f(p):
        s=Sc(len(p));m='steel' if not big else 'koiO';h='indigo' if not big else 'cream';w=1.0 if not big else 1.12;bob=.05*sw(t)
        s.add(E(p,(0,.8,-.18),(.42*w,.42,.72)),m);s.add(E(p,(0,.86,.38),(.46*w,.48,.4)),m);s.add(E(p,(0,.72,.62),(.3,.34,.24)),'white')
        c=np.array([0,1.36+bob,.62]);q=p-c;s.add(E(q,(0,0,.1),(.4,.36,.36)),m)
        for i in range(12):
            a=i*.5236;r=.45 if i%2 else .5;s.add(S(q,(math.cos(a)*r,math.sin(a)*r*.95,-.12),.17),h)
        for i in range(6):a=i*1.047+.4;s.add(S(q,(math.cos(a)*.3,math.sin(a)*.32,-.32),.2),h)
        x=q.copy();x[:,0]=np.abs(q[:,0]);s.add(E(x,(.3,.32,.02),(.12,.17,.08)),m);s.add(E(q,(0,-.1,.42),(.25,.16,.15)),m);s.add(E(q,(0,-.01,.56),(.1,.07,.07)),'black')
        s.add(E(q,(0,-.24,.42),(.2,.09,.13)),'eyeR');s.add(C(x,(.13,-.14,.52),(.13,-.27,.53),.045,.015),'white')
        s.add(S(x,(.16,.09,.4),.1),'white');s.add(S(x,(.16,.09,.47),.055),'gold' if not big else 'eyeR');s.add(C(x,(.06,.2,.42),(.28,.26,.36),.055,.03),h)
        for g in(-1,1):
            for z,ph in((.42,1),(-.6,-1)):
                l=.32*sw(t)*g*ph;s.add(C(p,(g*.27*w,.6,z),(g*.28*w,.1,z+l),.15,.13),m);s.add(E(p,(g*.28*w,.08,z+l+.07),(.15,.08,.19)),m);s.add(S(p,(g*.3*w,.36,z-.1+l*.5),.12),h)
        for i in range(5):a=-.3+i*.62;s.add(S(p,(math.cos(a+1.6)*.26,1.25+math.sin(a)*.3+.06*i,-.92-.05*i),.17-.012*i),h)
        if big:
            s.add(C(q,(0,.38,.16),(0,.78,.02),.1,.02),'goldG')
            for g in(-1,1):s.add(E(p,(g*.44,1.0,-.12),(.09,.2,.28)),'goldG')
        return s
    return hop(f,.07*abs(sw(t)),.55)
def oni(t,big):
    def f(p):
        s=Sc(len(p));k='eyeR';w=1 if not big else 1.12
        s.add(E(p,(0,1.02,0),(.46*w,.46,.36)),k);s.add(E(p,(0,.68,.02),(.4*w,.32,.34)),k)
        r=np.hypot(p[:,0]/w,p[:,2]);st=np.sin(p[:,1]*16+np.sin(np.arctan2(p[:,2],p[:,0])*4)*1.4)>.35
        if not big:s.add(np.maximum(r-.42-.05*np.clip(.7-p[:,1],0,1),np.abs(p[:,1]-.55)-.17)*.85,pick(st,'black','gold'))
        else:
            s.add(np.maximum(r-(.36+.2*np.clip((1.0-p[:,1])/.8,0,1)),np.abs(p[:,1]-.55)-.38)*.8,pick(np.abs(p[:,1]-.82)<.08,'gold','plum'));s.add(E(p,(-.32,1.18,.12),(.26,.34,.32)),'plum')
        y=1.66 if not big else 1.72;x=p.copy();x[:,0]=np.abs(p[:,0])
        s.add(E(p,(0,y,.06),(.36,.35,.34)),k)
        hc='black' if not big else 'koiO'
        for i in range(9):a=i*.7;s.add(S(p,(math.cos(a)*.3,y+.2+.1*math.sin(i*2.1),-.08+.24*math.sin(a)),.17 if not big else .21),hc)
        if big:
            for i in range(5):a=3.5+i*.6;s.add(C(p,(math.cos(a)*.32,y+.05,-.15+.1*math.sin(a)),(math.cos(a)*.62,y-.62,-.32),.2,.06),hc)
        s.add(C(x,(.15,y+.26,.2),(.24,y+.66,.2),.09,.015),'bone')
        if big:s.add(C(p,(0,y+.3,.24),(0,y+.76,.2),.09,.015),'goldG')
        s.add(S(x,(.13,y+.03,.32),.095),'white');s.add(S(x,(.13,y+.03,.39),.05),'gold');s.add(C(x,(.05,y+.13,.36),(.24,y+.2,.3),.05,.03),'black');s.add(E(p,(0,y-.05,.4),(.08,.07,.08)),k)
        s.add(E(p,(0,y-.2,.33),(.18,.075,.08)),'black');s.add(C(x,(.1,y-.24,.39),(.11,y-.08,.42),.035,.01),'bone')
        for g in(-1,1):s.add(C(p,(g*.17,.42,0),(g*.2,.12+max(0,sw(t)*g)*.25,.05+.1*sw(t)*g),.15,.13),k);s.add(E(p,(g*.2,.09+max(0,sw(t)*g)*.25,.14+.1*sw(t)*g),(.15,.08,.21)),k)
        h=np.array([.66*w,1.08+.08*sw(t),.42]);s.add(C(p,(.42*w,1.22,.05),h,.15,.13),k);s.add(S(p,h,.15),k)
        s.add(C(p,(-.42*w,1.22,.05),(-.7*w,.82+.12*sw(t),.24),.15,.13),k);s.add(S(p,(-.72*w,.78+.12*sw(t),.27),.14),k)
        L=1.15 if not big else 1.45;a=h+np.array([-.08,-.3,.05]);b=h+np.array([.38,L,-.2]);s.add(C(p,a,h+np.array([.08,.25,0]),.07),'brown');d=(b-h)
        s.add(C(p,h+d*.22,b,.13,.24 if not big else .3),'lacq')
        for i in range(8):
            u=.35+.62*(i/7);n=np.array([math.cos(i*2.3)*.8,-.1,math.sin(i*2.3)]);s.add(S(p,h+d*u+n*(.12+.14*u),.055),'gold')
        if big:s.add(S(p,(-.74*w,.5+.12*sw(t),.34),.19),'wood');s.add(S(p,(-.74*w,.74+.12*sw(t),.34),.11),'wood')
        return s
    return fl(f,.04*abs(sw(t)),.25)
# ---- the two highest ranks: lacquer and crest for a king, pale gold and a halo for a god
R.update({'crimG':['#7a0f2a','#b81a34','#ee3c3c','#ff7a4e','#ffd0a0'],'holyG':['#8f7be0','#b9a8f6','#dccfff','#f4ecff','#ffffff'],'moonG':['#3f7fd0','#6fb2f2','#a9dcff','#dcf6ff','#ffffff'],
 'goldW':['#7a4a20','#bd8434','#ecc05c','#ffe6a0','#fffdf0'],'lacq':['#0c0a18','#1d1630','#352548','#5d4066','#a67c9c'],'aqua':['#1f6a8a','#3fa6b8','#7fdccc','#c4f8e4','#ffffff']})
names[:]=list(R)
SWAP={'koma':({'koiO':'lacq','cream':'eyeR','white':'gold','goldG':'crimG'},{'koiO':'white','cream':'aqua','eyeR':'gold'}),
 'oni':({'eyeR':'indigo','plum':'eyeR','koiO':'crimG','bone':'gold','lacq':'gold','gold':'crimG','wood':'red'},{'eyeR':'goldW','plum':'white','koiO':'holyG','lacq':'white','bone':'goldG','wood':'aqua'}),
 'azuki':({'straw':'lacq','plum':'lacq','skin':'eyeR','wood':'gold','eyeR':'crimG'},{'plum':'white','skin':'goldW','wood':'gold','eyeR':'pinkG'}),
 'kotsu':({'white':'lacq','steel':'eyeR','bone':'gold','cyanG':'crimG'},{'white':'goldW','steel':'white','black':'holyG','cyanG':'goldG'}),
 'rokuro':({'plum':'lacq','white':'gold','skin':'eyeR','gold':'crimG'},{'plum':'white','white':'gold','black':'aqua','skin':'goldW'}),
 'tsurube':({'lacq':'eyeR','flameG':'crimG','straw':'gold'},{'lacq':'goldW','flameG':'holyG','black':'white','straw':'goldG'}),
 'raiju':({'brown':'lacq','cream':'gold','goldG':'crimG','moss':'eyeR','skin':'eyeR'},{'brown':'white','cream':'goldW','moss':'aqua','black':'steel','goldG':'moonG'}),
 'yukion':({'white':'indigo','aqua':'gold','steel':'lacq','cyanG':'crimG'},{'steel':'goldW','aqua':'gold','cyanG':'holyG'}),
 'kumo':({'lacq':'black','eyeR':'crimG','plum':'eyeR','skin':'cream'},{'lacq':'white','eyeR':'gold','plum':'aqua','black':'goldW'}),
 'nuri':({'stone':'lacq','moss':'eyeR','black':'crimG'},{'stone':'goldW','moss':'aqua','black':'brown'}),
 'chochin':({'paper':'crimG','red':'gold','skin':'lacq'},{'paper':'moonG','red':'gold','skin':'white','black':'gold'}),
 'karakasa':({'red':'lacq','wood':'eyeR','straw':'gold'},{'red':'white','wood':'aqua','straw':'goldG','skin':'white'}),
 'fox':({'white':'lacq','flameG':'crimG','red':'gold'},{'white':'goldW','flameG':'holyG'}),
 'kappa':({'moss':'indigo','brown':'lacq','straw':'gold','red':'gold'},{'moss':'aqua','brown':'gold','straw':'white','red':'white'}),
 'onibi':({'flameG':'crimG','bone':'lacq','black':'goldG'},{'flameG':'holyG','bone':'goldW'}),
 'hitotsu':({'plum':'lacq','skin':'eyeR','bone':'gold','red':'gold'},{'plum':'white','skin':'goldW','red':'gold','wood':'aqua'}),
 'itachi':({'steel':'lacq','cyanG':'crimG','cream':'eyeR'},{'steel':'white','cyanG':'goldG','cream':'goldW'}),
 'tanuki':({'brown':'lacq','cream':'eyeR','straw':'red'},{'brown':'goldW','cream':'white','straw':'white','black':'brown'})}
# yaw, head top y, head z, head width
HEAD={'koma':(.55,1.85,.6,.5),'oni':(.25,2.15,.1,.45),'azuki':(.3,1.9,.1,.44),'kotsu':(.3,2.0,.05,.45),'rokuro':(.3,3.5,.3,.4),'tsurube':(.15,1.75,.2,.62),'raiju':(.62,1.6,.55,.42),'yukion':(.3,2.0,.1,.45),'kumo':(.35,2.1,.15,.36),'nuri':(.28,2.35,.1,.6),'chochin':(0,1.78,.2,.62),'karakasa':(.3,2.35,.2,.62),'fox':(.62,1.5,.62,.4),'kappa':(.3,1.86,.05,.5),'onibi':(.3,1.35,.3,.5),'hitotsu':(.3,1.95,.05,.5),'itachi':(.45,1.85,.4,.36),'tanuki':(.3,2.2,.05,.62)}
def risen(k,t,rank):
    fn=K[k][0](t,True);yaw,hy,hz,w=HEAD[k];sm=np.arange(len(names))
    for a,b in SWAP[k][rank].items():sm[names.index(a)]=names.index(b)
    def f(p):
        s=fn(p);s.m=sm[s.m];q=rot(p,1,-yaw);x=q.copy();x[:,0]=np.abs(q[:,0])
        if rank==0:
            for a,b,r1,r2 in(((.08,hy,hz+w*.45),(w*.85,hy+.28,hz+w*.3),.1,.085),((w*.85,hy+.28,hz+w*.3),(w*.95,hy+.82,hz+w*.15),.085,.02)):s.add(C(x,a,b,r1,r2),'gold')
            s.add(S(q,(0,hy+.02,hz+w*.52),.15),'crimG')
            for i in range(5):
                a=i*1.257+t*1.57;r=w+.75;c=np.array([math.cos(a)*r,.45+.22*math.sin(a*2+t*6),math.sin(a)*r*.8]);s.add(C(p,c,c+np.array([0,.42,0]),.13,.02),'crimG')
        else:
            c=np.array([0,hy-.12,-.55]);v=p-c;rr=np.hypot(v[:,0],v[:,1]);a=np.arctan2(v[:,1],v[:,0])+t*math.pi/6;R0=w+.4
            s.add(np.hypot(rr-R0,v[:,2])-.065,'goldG');b=((a%(math.pi/6))-math.pi/12);s.add(np.maximum(np.maximum(np.abs(np.sin(b)*rr)-.075*np.clip((R0+.5-rr)/.4,0,1),np.abs(v[:,2])-.05),np.maximum(R0+.05-rr,rr-R0-.42)),'goldG')
            for i in range(9): # a floating sash
                u=lambda j:np.array([math.cos(.5-j*.46)*(w+.5),.55+1.15*math.sin(j/9*math.pi)+.12*math.sin(j*1.3+t*6.28),math.sin(.5-j*.46)*(w+.35)]);s.add(C(p,u(i),u(i+1),.075,.075),'aqua')
        return s
    return f
# ---- the other lantern bearers, cut from the same cloth
KIT={'tengu':{'red':'straw','gold':'red','white':'eyeR'},'yuki':{'red':'aqua','gold':'indigo','black':'steel'},'neko':{'red':'plum','gold':'eyeR','white':'cream'}}
def bearer(kind,t,yaw):
    fn=child(t,yaw);sm=np.arange(len(names))
    for a,b in KIT[kind].items():sm[names.index(a)]=names.index(b)
    def f(p):
        s=fn(p);s.m=sm[s.m];q=rot(p,1,-yaw);x=q.copy();x[:,0]=np.abs(q[:,0]);b=.1*sw(t)
        if kind=='tengu':
            s.add(C(q,(.42,1.84,.3),(.62,1.8,.72),.07,.05),'eyeR');s.add(B(q,(0,2.1,.18),(.11,.09,.1)),'lacq')
            for i in range(4):s.add(C(x,(.18,1.05,-.32),(.62+.13*i,1.62-.27*i+b,-.62),.1,.07),'lacq')
        if kind=='yuki':
            r=np.hypot(q[:,0],q[:,2]+.02);y=q[:,1];s.add(np.maximum(r-.68*np.clip((2.5-y)/1.05,0,1),np.abs(y-1.92)-.5)*.72+np.where((q[:,2]>.12)&(y<1.74),.3,0),pick(np.sin(np.arctan2(q[:,2],q[:,0])*16)>.1,'straw','cream'))
            s.add(np.maximum(np.hypot(q[:,0],q[:,2]+.05)-(.34+.3*np.clip((1.25-y)/.6,0,1)),np.abs(y-.98)-.27)*.75+np.where(q[:,2]>.3,.2,0),pick(np.sin(np.arctan2(q[:,2],q[:,0])*16)>.1,'straw','cream'))
        if kind=='neko':
            s.add(C(x,(.24,1.9,.02),(.36,2.32,.02),.17,.03),'black');s.add(C(x,(.25,1.94,.12),(.34,2.22,.1),.08,.02),'sak')
            for g in(-1,1):s.add(C(q,(g*.08,.6,-.4),(g*.42,.95+b*g,-.78),.075,.075),'black');s.add(C(q,(g*.42,.95+b*g,-.78),(g*.36,1.45,-.82),.075,.06),'black');s.add(S(q,(g*.36,1.55,-.82),.13),'blueG')
        return s
    return f
def jizo(p):
    s=Sc(len(p));s.add(E(p,(0,.62,0),(.4,.6,.34)),'stone');s.add(S(p,(0,1.36,.02),.36),'stone');s.add(np.maximum(E(p,(0,.94,.16),(.36,.26,.24)),-.01),'red');a=p.copy();a[:,0]=np.abs(p[:,0]);s.add(E(a,(.13,1.38,.35),(.07,.018,.03)),'black');s.add(B(p,(0,.08,0),(.5,.09,.42)),'stone');return s
F={}
def put(name,*a,**k):F[name]=render(*a,**k)
K=dict(chochin=(chochin,30,36,1.02),karakasa=(karakasa,32,42,1.2),fox=(fox,38,36,.98),kappa=(kappa,32,34,.95),onibi=(onibi,28,38,1.15),hitotsu=(hitotsu,28,36,1.02),itachi=(itachi,38,36,.98),tanuki=(tanuki,34,34,.98),azuki=(azuki,30,34,.95),kotsu=(kotsu,38,38,1.1),rokuro=(rokuro,36,56,1.75),tsurube=(tsurube,32,44,1.3),raiju=(raiju,38,38,1.05),yukion=(yukion,34,36,1.05),kumo=(kumo,46,38,1.0),nuri=(nuri,42,38,1.0),koma=(koma,42,44,1.15),oni=(oni,42,46,1.35))
KB=dict(chochin=(52,64,1.15),karakasa=(56,74,1.45),fox=(96,84,1.5),kappa=(50,54,.95),onibi=(46,58,1.15),hitotsu=(48,64,1.15),itachi=(58,58,.98),tanuki=(58,60,1.15),azuki=(48,56,1.05),kotsu=(60,62,1.2),rokuro=(56,86,1.85),tsurube=(48,64,1.35),raiju=(58,66,1.25),yukion=(52,64,1.2),kumo=(76,66,1.2),nuri=(74,62,1.2),koma=(62,68,1.2),oni=(72,78,1.6))
for k,(fn,w,h,cy) in K.items():
    for i in range(4):put(f'{k}{i}',fn(i/4,False),w,h,15,28,cy=cy*math.cos(math.radians(28))+.0,bias=-.1)
    w,h,cy=KB[k]
    for i in range(4):put(f'{k}B{i}',fn(i/4,True),w,h,22,28,cy=cy*math.cos(math.radians(28)),bias=-.1)
    for m,l in enumerate('CD'):
        for i in range(4):put(f'{k}{l}{i}',risen(k,i/4,m),w+(22 if m else 18),h+(30 if m else 12),22,28,cy=(cy+(.52 if m else .2))*math.cos(math.radians(28)),bias=-.08)
for d,yaw in(('F',.35),('B',math.pi-.35),('S',1.35)):
    for i in range(4):put(f'child{d}{i}',child(i/4,yaw),36,42,16.5,28,cy=.98,bias=-.08)
for i in range(4):put(f'wheel{i}',wheel(i/4),104,104,24,22,cy=1.75,bias=-.05)
for i in range(3):put(f'gasha{i}',gasha(i),150,136,27,20,cy=2.2,bias=-.08)
put('sakura0',tree(3,'sak',1.35,2.35,26),92,96,23,32,cy=1.35);put('sakura1',tree(11,'sak',1.5,2.0,28),96,88,23,32,cy=1.2);put('pine',pine,64,96,24,30,cy=1.35);put('willow',willow,84,92,24,28,cy=1.4)
put('jizo',jizo,30,38,18,28,cy=.8)
for k in KIT:
    for d,yaw in(('F',.35),('B',math.pi-.35),('S',1.35)):
        for i in range(4):put(f'{k}{d}{i}',bearer(k,i/4,yaw),42,48,16.5,28,cy=1.06,bias=-.08)
put('toro',toro,38,56,22,28,cy=.95);put('barrel',kago,46,42,22,30,cy=.72);put('banR',banner('red'),24,62,18,18,cy=1.45);put('banB',banner('indigo'),24,62,18,18,cy=1.45);put('pad1',pad(1),44,40,20,52,cy=.1);put('pad0',pad(0),44,36,20,52)
for i,v in enumerate((-.08,.08)):put(f'hang{i}',lantern(v),28,38,15,14)
# ---- small sprites
def grid(name,rows,pal,glow=''):
    h=len(rows);w=max(map(len,rows));im=np.zeros((h,w,4),np.uint8);nm=np.zeros((h,w,4),np.uint8);nm[:]=(128,128,0,255)
    for y,r in enumerate(rows):
        for x,c in enumerate(r):
            if c in pal:im[y,x]=(*hexc(pal[c]),255);nm[y,x,2]=230 if c in glow else 0
    F[name]=(im,nm)

grid('soul0',['..k..','.kgk.','kgwgk','kgwgk','.kgk.','..k..'],{'k':'#123a5a','g':'#4fd0ff','w':'#ffffff'},'gw')
grid('soul1',['...k...','..kgk..','.kgwgk.','kgwwwgk','kgwwwgk','.kgwgk.','..kkk..'],{'k':'#14502a','g':'#6ee85a','w':'#ffffff'},'gw')
grid('soul2',['....k....','...kgk...','..kgwgk..','.kgwwwgk.','kgwwwwwgk','kgwwwwwgk','.kgwwwgk.','..kgggk..','...kkk...'],{'k':'#5a1230','g':'#ff5a7a','w':'#ffffff'},'gw')
grid('coin',['..kkk..','.kyyyk.','kyykyyk','kykkkyk','kyykyyk','.kyyyk.','..kkk..'],{'k':'#6a3c10','y':'#ffd04a'},'')
grid('dango',['....kk....','...kppk...','...kppk...','....kk....','...kwwk...','...kwwk...','....kk....','...kggk...','...kggk...','....kk....','....bb....','....bb....','....bb....'],{'k':'#2a1a28','p':'#ff9ab8','w':'#fff6e4','g':'#9ad06a','b':'#c49240'})
grid('chest',['..kkkkkkkkkkkk..','.krrrryyyyrrrrk.','krrrrryyyyrrrrrk','krrrrryyyyrrrrrk','kyyyyyykkyyyyyyk','kyyyyyykkyyyyyyk','krrrrrryyrrrrrrk','krrrrrryyrrrrrrk','krrrrrryyrrrrrrk','kyyyyyyyyyyyyyyk','kkkkkkkkkkkkkkkk'],{'k':'#2a1020','r':'#c8302f','y':'#ffc94a'},'y')
grid('peach',['......kk.....','.....kbk.kk..','..kkkkbkkggk.','.kpppkbkggk..','kpwwpprkgk...','kpwpppprrk...','kpppppprrk...','kpppppprrk...','.kppppprrk...','..kpppprk....','...kpprk.....','....kkk......'],{'k':'#3a1028','p':'#ff9ab0','w':'#fff0f0','r':'#e8567a','b':'#7a4a20','g':'#7ad05a'},'w')
grid('glass',['kkkkkkkkkkk','kyyyyyyyyyk','kkkkkkkkkkk','.kc.....ck.','.kcssssscK.'.lower(),'..kcssscK..'.lower(),'...kcsck...','....ksk....','...kcsck...','..kc.s.ck..','.kc.sss.ck.','.kcssssscK.'.lower(),'kkkkkkkkkkk','kyyyyyyyyyk','kkkkkkkkkkk'],{'k':'#1c2a4a','y':'#e8b04a','c':'#9ae8ff','s':'#fff0b0'},'cs')
grid('taiko',['..kkkkkkkkk..','.kwwwwwwwwwk.','kwwwwyywwwwwk','kwwwyywwwwwwk','kwwyyyyywwwwk','kwwwwyywwwwwk','kkwwyywwwwwkk','krkkkkkkkkkrk','krrrrrrrrrrrk','kyryryryryryk','krrrrrrrrrrrk','.krrrrrrrrrk.','..kkkkkkkkk..'],{'k':'#2a1020','w':'#fff4dc','y':'#ffb020','r':'#c8302f'},'y')
grid('club',['.........kkk.','........kiiik','.......kiyiik','......kiiiiik','.....kiyiiiyk','....kiiiiiik.','...kiyiiyik..','..kiiiiiik...','..kiiyiik....','..kkiiik.....','.krkkkk......','krrk.........','krk..........','.k...........'],{'k':'#1a1428','i':'#7a5a9a','y':'#ffd860','r':'#d23a2a'},'y')
grid('ofuda',['kkkkkkkkk','kwwwwwwwk','kwrrrrrwk','kwwwrwwwk','kwrrrrrwk','kwwwrwwwk','kwwrrrwwk','kwrwrwrwk','kwwwrwwwk','kwwrrrwwk','kwrwwwrwk','kwwwwwwwk','kwwwwwwwk','.kwwkwwk.','..kk.kk..'],{'k':'#4a3a2a','w':'#fff2c8','r':'#d23a2a'},'w')
grid('fue',['..........kkk','.........kbbk','........kbkbk','.......kbbbk.','......kbkbk..','.....kbbbk...','....kbkbk....','...kbbbk.....','..krrbk......','.krrkk.......','kckk.........','kckk.........','.kck.........'],{'k':'#1c2030','b':'#d8a850','r':'#d23a2a','c':'#5fd8ff'},'c')
grid('bean',['.kkk.','krrrk','krwrk','krrrk','.kkk.'],{'k':'#3a0a18','r':'#d8343a','w':'#ffd0b0'},'w')
grid('slab',['kkkkkkkkkkkkkkkk','khhhhhhhhhhhhhhk','khsssssksssssssk','khssssskssssssdk','khsssskksssssddk','khssssksssssssdk','kkkkkkkkkkkkkkkk','khhhkhhhhhhhhhhk','khssksssssskkssk','khssksssssskssdk','khsskssssskkssdk','khdddddddddddddk','kkkkkkkkkkkkkkkk'],{'k':'#1c2234','h':'#c8d4dc','s':'#8a9cac','d':'#5a6a80'})
grid('ice',['......kk......','.....kwck.....','..k..kwck..k..','.kwk.kwcck.kck','.kwckkwcckkwck','kwcckwwccckwck','kwccckwccckwck','kwccckwcccwcck','.kwccckcccwcck','.kwcccwcccccck','..kwccwcccccck','..kwccccccccck','...kkkkkkkkkk.'],{'k':'#4fb8ea','w':'#ffffff','c':'#a8ecff'},'kwc')
grid('fire',['...o...','..oyo..','.oywyo.','oywwwyo','oywwwyo','.oywyo.','..ooo..'],{'o':'#ff5a1f','y':'#ffc23d','w':'#fff6d0'},'oyw')
grid('bfire',['...o...','..oyo..','.oywyo.','oywwwyo','oywwwyo','.oywyo.','..ooo..'],{'o':'#2f6cf0','y':'#6cd0ff','w':'#f0feff'},'oyw')
grid('water',['..kkkkkk..','.kbbbbbbk.','kbccwwccbk','kbccwwccbk','.kbbbbbbk.','..kkkkkk..'],{'k':'#123a80','b':'#2f8cf0','c':'#8ae4ff','w':'#ffffff'},'cw')
grid('slash',['kww.......','.kwww.....','..kwwww...','...kwwww..','....kwwww.','....kwwww.','...kwwww..','..kwwww...','.kwww.....','kww.......'],{'k':'#4fd8d0','w':'#f4ffff'},'kw')
grid('bone',['kk......kk','kwk....kwk','kwwkkkkwwk','.kwwwwwwk.','.kwwwwwwk.','kwwkkkkwwk','kwk....kwk','kk......kk'],{'k':'#2a2038','w':'#ffeec8'},'w')
# digits 5x7
D={'0':'01110100011001110101110011000101110','1':'00100011000010000100001000010001110','2':'01110100010000100110010001000011111','3':'11110000010000101110000010000111110','4':'00010001100101010010111110001000010','5':'11111100001111000001000011000101110','6':'01110100001000011110100011000101110','7':'11111000010001000100010000100001000','8':'01110100011000101110100011000101110','9':'01110100011000101111000010000101110'}
for d,b in D.items():
    a=np.pad(np.array(list(b)).reshape(7,5)=='1',1);q=np.pad(a,1);e=np.zeros_like(a)
    for dy in(-1,0,1):
        for dx in(-1,0,1):e|=q[1+dy:1+dy+a.shape[0],1+dx:1+dx+a.shape[1]]
    grid('d'+d,[''.join('w' if a[y,x] else 'k' if e[y,x] else '.' for x in range(7)) for y in range(9)],{'w':'#ffffff','k':'#10201c'},'w')
# ---- 16px tiles
def noise(n,s):
    g=np.random.default_rng(s).random((n,n));return (g+np.roll(g,1,0)+np.roll(g,1,1)+np.roll(g,(1,1),(0,1)))/4
def tile(name,ramp,fn):
    im=np.zeros((16,16,4),np.uint8);nm=np.zeros((16,16,4),np.uint8);nm[:]=(128,128,0,255)
    for y in range(16):
        for x in range(16):
            v=fn(x,y);rr=ramp
            if isinstance(v,tuple):rr,v=v
            im[y,x]=(*hexc(R[rr][int(np.clip(v,0,4))]),255)
    F['t_'+name]=(im,nm)
def paving(s,moss):
    z=noise(16,s);g=noise(16,s+50)
    def f(x,y):
        row=y//8;sx=(x+row*5)%16;j=(y%8==7) or (sx%8==7);v=.6 if j else 2.1+(z[y,x]-.5)*2.6+(.8 if (y%8==0 or sx%8==0) else 0)
        return ('leaf',1+g[y,x]*2.6) if moss and g[y,x]>(.52 if not j else .4) else v
    return f
def bricks(s,moss):
    z=noise(16,s);g=noise(16,s+9)
    def f(x,y):
        row=y//5;sx=(x+row*6)%16;j=(y%5==4)or(sx%9==8);v=.3 if j else 1.6+(z[y,x]-.5)*2.4+(.7 if y%5==0 else 0)
        return ('leaf',1.2+g[y,x]*2) if moss and g[y,x]>.5+(y/40) else v
    return f

for i in range(3):tile(f'pave{i}','stone',paving(20+i,i==2))
for i in range(2):tile(f'brick{i}','stone',bricks(30+i,i==1))
z=noise(16,3);tile('grass0','pine',lambda x,y:1.1+z[y,x]*2.6);z2=noise(16,5);tile('grass1','pine',lambda x,y:('sak',2) if (x,y) in((3,4),(11,9),(7,14)) else 1.1+z2[y,x]*2.9)
for i in range(3):
    zz=noise(16,60+i);tile(f'earth{i}','bark',lambda x,y,zz=zz,i=i:1.35+zz[y,x]*2.2+(.9 if (x*5+y*11+i*7)%47==0 else 0))
z3=noise(16,8);tile('dirt','bark',lambda x,y:1.+z3[y,x]*2.4)
tile('wood','wood',lambda x,y:2.2+(noise(16,4)[y//3,x]-.5)*2-(x%8==7)*1.2);tile('roof','black',lambda x,y:(3.5 if x%4==1 else 2.1 if x%4<3 else .7)-(y%5==4)*1.5);tile('ridge','black',lambda x,y:3.2-(y%4)*.7)
tile('plank','bark',lambda x,y:2.6+(noise(16,6)[y//4,x]-.5)*2.2-(y%4==3)*1.6)
zp=noise(16,12);tile('wall','cream',lambda x,y:('bark',1.5) if x<2 or y<2 or y>13 else 1.5+zp[y,x]*1.3)
tile('board','bark',lambda x,y:2.4+(zp[y,x//2]-.5)*2-(x%4==3)*1.5-(y in(0,15))*1)
tile('shoji','cream',lambda x,y:('bark',1) if x%5==0 or y%5==0 or x==15 or y==15 else ('goldG',2+(1 if 4<y<11 else 0)))
for y in range(16):
    for x in range(16):
        if not(x%5==0 or y%5==0 or x==15 or y==15):F['t_shoji'][1][y,x,2]=95
tile('noren','indigo',lambda x,y:('white',3) if (x-8)**2+(y-7)**2<14 and (x-8)**2+(y-7)**2>5 else (0 if x%8==0 or y>14 else 2+(y<3)))
tile('awn','red',lambda x,y:('cream',3.4) if (x//4)%2 else 2.6-(y>13)*1.4)
tile('goods','straw',lambda x,y:[('red',3),('gold',3),('moss',3),('sak',3)][((x//4)+(y//4)*3)%4] if (x%4 not in(0,)) and y%4!=0 else 1)
# ---- pack
W=1024;x=y=sh=0;order=sorted(F,key=lambda k:-F[k][0].shape[0]);pos={}
for k in order:
    h,w=F[k][0].shape[:2]
    if x+w+2>W:x=0;y+=sh+2;sh=0
    pos[k]=(x+1,y+1,w,h);x+=w+2;sh=max(sh,h)
H=y+sh+2;A=np.zeros((H,W,4),np.uint8);N=np.zeros((H,W,4),np.uint8);N[:]=(128,128,0,255)
for k,(px_,py_,w,h) in pos.items():
    A[py_:py_+h,px_:px_+w]=F[k][0];N[py_:py_+h,px_:px_+w]=F[k][1]
def b64(a):
    f=io.BytesIO();Image.fromarray(a).save(f,'PNG');return 'data:image/png;base64,'+base64.b64encode(f.getvalue()).decode()
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','art.js'),'w').write('// Generated by tools/make-art.py\nwindow.ART='+json.dumps({'w':W,'h':H,'f':pos,'color':b64(A),'normal':b64(N[...,:3])},separators=(',',':'))+';\n')
if '--view' in sys.argv:
    bg=Image.new('RGB',(W,H),'#26405a');im=Image.fromarray(A);bg.paste(im,(0,0),im);bg.resize((W*2,H*2),0).save('atlas.png')
print(W,H)

if '--icons' in sys.argv: # the great lantern in front of the moon
    n=64;yy,xx=np.mgrid[0:n,0:n];g=np.zeros((n,n,3));top,low=np.array([13,18,48.]),np.array([74,38,84.]);g[:]=(top+(low-top)*(yy/n)[...,None]**1.4)
    m=np.hypot(xx-41,yy-20)<15;g[m]=[255,226,160];g[(np.hypot(xx-41,yy-20)<17)&~m]=[150,110,110];g[yy>54]=[26,16,40]
    s=F['chochinB0'][0];ys,xs=np.where(s[...,3]>0);s=s[ys.min():ys.max()+1,xs.min():xs.max()+1];h,w=s.shape[:2];o=Image.fromarray(g.astype(np.uint8)).convert('RGBA');o.alpha_composite(Image.fromarray(s),((n-w)//2,58-h))
    for name,z in(('icon-512',512),('icon-192',192),('apple-touch-icon',180)):o.resize((512,512),0).resize((z,z),Image.LANCZOS if z<512 else 0).convert('RGB').save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..',name+'.png'))
