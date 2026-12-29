# 小さな立体モデルからドット絵を描き、../art.js を作る。
# 使い方: pip install numpy pillow && python3 make-art.py（--view で一覧画像 atlas.png も出す）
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
    img=img.reshape(h,w,4);nm=nm.reshape(h,w,4)
    if outline:
        a=img[...,3]>0;pad=np.pad(a,1);edge=(pad[:-2,1:-1]|pad[2:,1:-1]|pad[1:-1,:-2]|pad[1:-1,2:])&~a
        img[edge]=(*hexc(out),255)
    return img,nm
# ---- models
def crane(flap,bank=0):
    def f(p):
        p=rot(p,2,bank);s=Sc(len(p));q=p.copy();q[:,0]=np.abs(p[:,0])
        s.add(E(p,(0,0,.05),(.36,.34,.78)),'white')
        s.add(C(p,(0,.12,-.55),(0,.3,-1.15),.17,.12),pick(p[:,2]<-.75,'black','white'))
        s.add(S(p,(0,.36,-1.28),.2),'white');s.add(S(p,(0,.55,-1.27),.13),'red');s.add(C(p,(0,.3,-1.4),(0,.2,-1.8),.07,.03),'gold')
        s.add(E(p,(0,.02,.95),(.3,.1,.42)),'black')
        w=rot(q-np.array([.22,.12,-.15]),2,-flap);
        a=rot(w,1,.22);s.add(E(a,(.62,0,.05),(.7,.09,.48)),pick(a[:,2]>.3,'black','white'))
        v=w-np.array([1.05,0,-.12]);v=rot(v,2,flap*.9);v=rot(v,1,-.42)
        s.add(E(v,(.42,0,.12),(.62,.07,.34)),pick((v[:,0]>.55)|(v[:,2]>.25),'black','white'))
        return s
    return f
def bird(kind,flap,bank=0):
    # One rig, six birds: wing plan, tail and markings differ.
    def f(p):
        p=rot(p,2,bank);s=Sc(len(p));a=p.copy();a[:,0]=np.abs(p[:,0]);X,Z=a[:,0],p[:,2]
        def wing(root,parts):
            w=rot(a-np.array(root),2,-flap)
            for (jx,jz,turn,cx,cz,rx,rz,mat,bend) in parts:
                v=w-np.array([jx,0,jz]);v=rot(v,2,flap*bend);v=rot(v,1,turn);s.add(E(v,(cx,0,cz),(rx,.075,rz)),mat(v) if callable(mat) else mat)
        if kind=='swallow':
            s.add(E(p,(0,0,0),(.27,.27,.7)),'navy');s.add(S(p,(0,.12,-.72),.25),'navy');s.add(E(p,(0,.16,-.92),(.15,.14,.13)),'red');s.add(C(p,(0,.1,-.98),(0,.08,-1.14),.06,.02),'gold')
            wing([.16,.1,-.25],[(0,0,.05,.5,.02,.62,.24,'navy',0),(.82,.02,-.62,.55,.05,.82,.17,lambda v:pick(v[:,0]>.75,'black','navy'),.8)])
            s.add(C(a,(.08,0,.6),(.42,0,1.75),.1,.03),'navy');s.add(E(p,(0,.24,.2),(.13,.05,.3)),'white')
        if kind=='owl':
            s.add(E(p,(0,0,.1),(.46,.42,.72)),pick(np.sin(Z*13+np.sin(X*9))>.35,'cream','brown'));s.add(E(p,(0,.14,-.62),(.48,.4,.42)),pick(np.sin(X*15)*np.sin(Z*13)>.45,'cream','brown'))
            s.add(C(a,(.26,.4,-.62),(.42,.66,-.86),.12,.03),'brown');s.add(E(a,(.2,.3,-.96),(.13,.13,.1)),'goldG');s.add(C(p,(0,.22,-1.),(0,.16,-1.14),.07,.02),'gold')
            bar=lambda v:pick(np.sin(v[:,0]*11)>.3,'cream','brown')
            wing([.3,.06,-.1],[(0,0,.08,.55,.08,.68,.5,bar,0),(.88,0,-.25,.42,.08,.6,.42,bar,.7)]);s.add(E(p,(0,0,.95),(.38,.08,.36)),pick(np.sin(Z*17)>.2,'cream','brown'))
        if kind=='hawk':
            s.add(E(p,(0,0,0),(.38,.36,.8)),'brown');s.add(E(p,(0,.14,-.86),(.26,.25,.32)),'white');s.add(C(p,(0,.16,-1.1),(0,.06,-1.36),.12,.03),'gold')
            wing([.24,.1,-.2],[(0,0,.16,.6,.08,.74,.44,'brown',0)]+[(1.08,.02+i*.1,.28-i*.27,.46-i*.03,.0,.6-i*.05,.13,'black' if i%2 else 'brown',.7) for i in range(5)])
            t=np.arctan2(X,Z-.55);r=np.hypot(X,Z-.55);s.add(np.maximum(np.maximum(r-.85,(t-.5)*r),np.abs(p[:,1])-.06)*.8,pick(np.sin(r*15)>.3,'black','cream'))
        if kind=='peacock':
            t=np.arctan2(X,Z-.1);r=np.hypot(X,Z-.1);k=np.round(t/.3)*.3;ex=np.hypot(X-np.sin(k)*1.42,(Z-.1)-np.cos(k)*1.42);rim=1.78+.1*np.cos(t/.3*2*np.pi)
            m=np.where(ex<.2,names.index('gold'),names.index('teal'));m=np.where(ex<.12,names.index('cyanG'),m);m=np.where((np.abs(np.sin(t/.3*np.pi))>.93)&(r<1.2),names.index('leaf'),m)
            s.add(np.maximum(np.maximum(r-rim,(t-1.25)*r),np.abs(p[:,1]+.12-.1*r)-.05)*.7,m)
            s.add(E(p,(0,.1,-.1),(.3,.3,.56)),'navy');s.add(C(p,(0,.2,-.5),(0,.42,-1.0),.17,.11),'navy');s.add(S(p,(0,.46,-1.12),.17),'navy');s.add(C(p,(0,.42,-1.24),(0,.36,-1.42),.06,.02),'gold')
            s.add(C(a,(.02,.6,-1.1),(.17,.82,-1.),.035,.05),'cyanG');wing([.2,.16,-.2],[(0,0,.5,.42,.06,.5,.26,lambda v:pick(np.sin(v[:,0]*16)>.2,'teal','navy'),0)])
        if kind=='crow':
            s.add(E(p,(0,0,0),(.36,.34,.74)),'crow');s.add(E(p,(0,.14,-.76),(.25,.24,.3)),'crow');s.add(C(p,(0,.16,-.98),(0,.1,-1.34),.11,.03),'black')
            s.add(np.maximum(np.hypot(X,Z-.02)-.24,np.abs(p[:,1]-.33)-.05),'red');s.add(np.maximum(np.abs(np.hypot(X,Z-.02)-.27)-.035,np.abs(p[:,1]-.33)-.05),'goldG')
            wing([.24,.1,-.18],[(0,0,.2,.56,.08,.7,.42,'crow',0)]+[(1.0,.0+i*.11,.34-i*.3,.44,.0,.58-i*.04,.12,'crow' if i%2 else 'black',.75) for i in range(5)])
            for g in(-.34,0,.34):s.add(C(p,(g*.3,-.05,.6),(g,0,1.45),.13,.07),'crow' if g else 'black')
        if kind=='phoenix':
            s.add(E(p,(0,0,0),(.33,.32,.72)),'flameG');s.add(C(p,(0,.12,-.5),(0,.34,-1.0),.17,.12),'red');s.add(S(p,(0,.38,-1.1),.19),'gold');s.add(C(p,(0,.36,-1.24),(0,.28,-1.46),.06,.02),'goldG')
            for g in(-.14,0,.14):s.add(C(p,(g*.4,.5,-1.05),(g,.78,-.78),.045,.06),'flameG')
            wing([.22,.1,-.2],[(0,0,.2,.56,.06,.7,.4,'red',0)]+[(.95,-.02+i*.12,.36-i*.3,.5-i*.03,.0,.66-i*.05,.13,'flameG' if i%2==0 else 'gold',.8) for i in range(5)])
            for g in(-.5,-.2,.2,.5):s.add(C(p,(g*.25,0,.55),(g+.1*np.sign(g)*np.sin(flap*4),0,1.75-abs(g)*.5),.1,.05),'flameG' if abs(g)<.3 else 'red');s.add(S(p,(g+.1*np.sign(g)*np.sin(flap*4),.03,1.75-abs(g)*.5),.13),'cyanG' if abs(g)<.3 else 'goldG')
        return s
    return f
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
def koi(ph):
    def f(p):
        s=Sc(len(p));b=.17*np.sin(p[:,2]*1.9+ph)*np.clip(.9-p[:,2]*.6,.1,1.6);q=p.copy();q[:,0]-=b;a=q.copy();a[:,0]=np.abs(q[:,0])
        pat=np.sin(q[:,2]*3.3+.6)+np.sin(q[:,0]*6+q[:,2]*2)*.5>.35
        z=q[:,2];rad=.47*np.sqrt(np.clip(1-np.abs((z-.45)/1.5)**2.2,0.004,1))*np.where(z<.2,np.clip(1+(z-.2)*.42,.25,1),1)
        d=np.maximum(np.hypot(q[:,0],q[:,1]*1.15)-rad,np.abs(z-.35)-1.6)*.6;s.add(d,pick(pat,'koiO','koiW'))
        s.add(S(a,(.3,.24,1.45),.1),'black');s.add(C(a,(.2,.02,1.75),(.48,0,2.0),.045,.02),'gold')
        s.add(E(rot(a-np.array([.36,-.05,.95]),1,.75),(.24,0,0),(.32,.05,.17)),'koiW');s.add(E(rot(a-np.array([.24,-.05,-.1]),1,.75),(.16,0,0),(.2,.04,.11)),'koiW')
        s.add(E(rot(a-np.array([.02,0,-1.1]),1,1.15),(.34,0,0),(.46,.05,.17)),'koiO');s.add(E(q,(0,.4,.3),(.045,.18,.55)),'koiO')
        return s
    return f
def dhead(p):
    s=Sc(len(p));a=p.copy();a[:,0]=np.abs(p[:,0])
    s.add(E(p,(0,0,0),(.62,.5,.8)),pick(np.sin(p[:,2]*9)*np.sin(p[:,0]*8)>.55,'cyanG','white'));s.add(E(p,(0,-.06,.85),(.4,.3,.55)),'white');s.add(E(a,(.17,.16,1.24),(.12,.1,.12)),'gold')
    s.add(E(a,(.37,.36,.45),(.17,.17,.2)),'gold');s.add(E(a,(.38,.5,.5),(.09,.09,.13)),'black');s.add(C(a,(.14,.5,.2),(.56,.52,.32),.09,.05),'koiO')
    s.add(C(a,(.3,.4,-.25),(.62,.85,-.95),.13,.07),'gold');s.add(C(a,(.5,.72,-.7),(.95,.85,-.85),.07,.03),'gold')
    s.add(C(a,(.3,-.05,1.15),(1.05,.1,1.45),.05,.03),'gold');s.add(C(a,(1.05,.1,1.45),(1.4,.15,.9),.035,.02),'gold')
    for i in range(4):s.add(E(rot(a-np.array([.3+i*.09,.1,-.35-i*.12]),1,.9+i*.16),(.42,0,0),(.5,.09,.16)),'cyanG' if i%2 else 'koiO')
    return s
def dbody(k):
    def f(p):
        s=Sc(len(p));a=p.copy();a[:,0]=np.abs(p[:,0]);sc=np.sin(p[:,2]*10+np.abs(np.sin(p[:,0]*6))*2)
        s.add(E(p,(0,0,0),(.6-k*.06,.5,.78)),pick(np.sin(p[:,2]*3.1+p[:,0]*4)>.25,'koiO','white') if k==0 else pick(sc>.75,'cyanG','white'))
        s.add(E(p,(0,.42,0),(.07,.32,.55)),'koiO');s.add(E(rot(a-np.array([.45,0,.05]),1,-.5),(.24,0,0),(.34,.05,.15)),'koiO');return s
    return f
def dtail(p):
    s=Sc(len(p));a=p.copy();a[:,0]=np.abs(p[:,0]);s.add(C(p,(0,0,.6),(0,0,-.4),.42,.16),'white')
    for i in range(3):s.add(E(rot(a-np.array([.02,0,-.4]),1,.75+i*.33),(.5,0,0),(.62-i*.1,.06,.17)),'koiO' if i%2 else 'cyanG')
    return s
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
def bud(k):
    def f(p):
        s=Sc(len(p));ang=np.arctan2(p[:,2],p[:,0]);w=1+.13*np.cos(ang*5+p[:,1]*1.6);q=p/np.stack([w,np.ones(len(p)),w],1)
        r=.5*np.clip(1.15-np.clip(p[:,1]*.75+.15,0,1.1),.05,1);d=E(q,(0,.05,0),(.58+k,.9,.58+k))*.7
        m=pick(np.cos(ang*5+p[:,1]*1.6)<-.55,'pinkG','petal');m=np.where(p[:,1]>.66,names.index('petal3'),m);s.add(d,m)
        a=((ang+np.pi/5)%(2*np.pi/5))-np.pi/5;rr=np.hypot(p[:,0],p[:,2]);l=np.stack([rr*np.cos(a),p[:,1],rr*np.sin(a)],1)
        s.add(E(rot(l-np.array([.2,-.72,0]),2,-.35),(.42,0,0),(.46,.07,.24)),'leaf');return s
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
def reed(p):
    s=Sc(len(p))
    for i,(x,z,h,l) in enumerate([(-.4,0,1.5,-.3),(-.15,.2,2.,.15),(.1,-.1,1.7,-.1),(.35,.1,2.2,.3),(.5,-.2,1.3,.4),(-.55,.2,1.1,-.5)]):
        s.add(C(p,(x,-.2,z),(x+l,h,z),.075,.03),'leaf')
        if i%2:s.add(C(p,(x+l,h,z),(x+l*1.15,h+.42,z),.11,.09),'bark')
    return s
F={}
def put(name,*a,**k):F[name]=render(*a,**k)
for i,v in enumerate((.55,.2,-.2,-.42,-.1,.3)):put(f'crane{i}',crane(v),56,42,12.2,60,cy=-.0)
put('craneL',crane(.12,.5),56,42,12.2,60);put('craneR',crane(.12,-.5),56,42,12.2,60)
DIM={'swallow':-.16,'owl':-.16,'hawk':-.2,'peacock':-.14,'crow':-.3,'phoenix':-.14}
SHAPE={'swallow':(46,44,11.6,.0),'owl':(48,38,11.6,.0),'hawk':(52,42,11.2,.05),'peacock':(50,48,12,-.4),'crow':(50,42,11.2,.0),'phoenix':(52,50,11.2,-.1)}
for k,(w,h,px,cy) in SHAPE.items():
    for i,v in enumerate((.55,.2,-.2,-.42,-.1,.3)):put(f'{k}{i}',bird(k,v*(.35 if k=='peacock' else 1)),w,h,px,60,cy=cy,bias=DIM[k])
    put(k+'L',bird(k,.12,.5),w,h,px,60,cy=cy,bias=DIM[k]);put(k+'R',bird(k,.12,-.5),w,h,px,60,cy=cy,bias=DIM[k])
for i,v in enumerate((.75,.25,-.25,.25)):put(f'moth{i}',moth(v),38,32,11,62)
for i,v in enumerate((.6,.25,-.15,.25)):put(f'queen{i}',moth(v,True),124,96,35,62)
for i,v in enumerate((-.12,0,.12,0)):put(f'lantern{i}',lantern(v),28,38,15,14)
for i in range(6):put(f'koi{i}',koi(i*math.pi/3),28,50,12.5,62,cy=-.3)
for i in range(3):put(f'bud{i}',bud(i*.05),30,36,15.5,30)
for o in range(4):
    for r in range(3):put(f'boss{o}{r}',lotus(o/3,r/3),134,124,37,58,cy=.12)
put('dhead',dhead,64,72,20,60,cy=.12)
for i in range(2):put(f'dbody{i}',dbody(i),40,40,20,62)
put('dtail',dtail,44,46,20,62)
put('sakura0',tree(3,'sak',1.35,2.35,26),92,96,23,32,cy=1.35);put('sakura1',tree(11,'sak',1.5,2.0,28),96,88,23,32,cy=1.2);put('pine',pine,64,96,24,30,cy=1.35)
put('maple',tree(5,'koiO',1.2,2.1,22),84,86,23,32,cy=1.2)
put('toro',toro,38,56,22,28,cy=.95);put('reed',reed,44,58,22,20,cy=.95);put('pad0',pad(0),44,36,20,52);put('pad1',pad(1),44,40,20,52,cy=.1)
# ---- hand-placed small sprites
def grid(name,rows,pal,glow=''):
    h=len(rows);w=max(map(len,rows));im=np.zeros((h,w,4),np.uint8);nm=np.zeros((h,w,4),np.uint8);nm[:]=(128,128,0,255)
    for y,r in enumerate(rows):
        for x,c in enumerate(r):
            if c in pal:im[y,x]=(*hexc(pal[c]),255);nm[y,x,2]=230 if c in glow else 0
    F[name]=(im,nm)
def orb(name,n,cols,inner=None):
    c=(n-1)/2;im=np.zeros((n,n,4),np.uint8);nm=np.zeros((n,n,4),np.uint8);nm[:]=(128,128,0,255)
    for y in range(n):
        for x in range(n):
            r=math.hypot(x-c,y-c)/(n/2)
            for lim,col,g in cols:
                if r<=lim:im[y,x]=(*hexc(col),255);nm[y,x,2]=g
    F[name]=(im,nm)
orb('shotA',11,[(1.0,'#3d0a1c',0),(.84,'#f2362f',60),(.56,'#ff9d78',80),(.36,'#fff4e8',110)])
orb('shotB',11,[(1.0,'#150d45',0),(.84,'#3f5bf5',60),(.56,'#92b2ff',80),(.36,'#f2f7ff',110)])
orb('shotC',15,[(1.0,'#4a1410',0),(.86,'#e85a1c',30),(.62,'#ffa63d',40),(.34,'#fff0c0',70)])
orb('ally',9,[(1.0,'#2b5a14',90),(.8,'#a8f03c',220),(.5,'#ffffff',255)])
orb('spark',5,[(1.0,'#ffffff',255)])
n=19;im=np.zeros((n,n,4),np.uint8);nm=np.zeros((n,n,4),np.uint8);nm[:]=(128,128,0,255)
for y in range(n):
    for x in range(n):
        a=math.atan2(y-9,x-9);r=math.hypot(x-9,y-9);e=5.4+3.9*abs(math.cos(a*4))**3
        for lim,col,g in((e+.9,'#1b0216',0),(e,'#ff2f8e',170),(5.2,'#ffb3d8',220),(4,'#23021a',0),(1.6,'#ff2f8e',230)):
            if r<=lim:im[y,x]=(*hexc(col),255);nm[y,x,2]=g
F['thorn']=(im,nm)
grid('bolt',['..o..','.owo.','.owo.','owwwo','owwwo','owwwo','owwwo','.owo.','.owo.','.owo.','..o..','..o..'],{'o':'#ffc94a','w':'#ffffff'},'ow')
grid('fly',['...k...','..kgk..','.kgwgk.','kgwwwgk','.kgwgk.','..kgk..','...k...'],{'k':'#1d5a2e','g':'#7be04a','w':'#f4ffc8'},'g')
grid('lance',['..o..']+['.owo.']*3+['owwwo']*16+['.owo.']*3+['..o..'],{'o':'#ff8db4','w':'#ffffff'},'ow')
frame=['..kkkkkkkkkkk..','.kbbbbbbbbbbbk.','kblllllllllllbk','kblfffffffffldk']+['kblfffffffffldk']*7+['kblfffffffffldk','kbdddddddddddbk','.kbbbbbbbbbbbk.','..kkkkkkkkkkk..']
icon={ # 9x9 glyphs on a little charm
 'power':(['....w....','...www...','..wwwww..','.wwwwwww.','wwwwwwwww','...www...','...www...','...www...','...www...'],'#d8352f'),
 'heal':(['...www...','...www...','...www...','wwwwwwwww','wwwwwwwww','wwwwwwwww','...www...','...www...','...www...'],'#2f9e58'),
 'ring':(['..wwwww..','.ww...ww.','ww.....ww','w.......w','w.......w','w.......w','ww.....ww','.ww...ww.','..wwwww..'],'#8aa81c'),
 'guard':(['wwwwwwwww','wwwwwwwww','ww.....ww','ww.....ww','ww.....ww','.ww...ww.','.wwwwwww.','..wwwww..','....w....'],'#2f74d8'),
 'rapid':(['ww..ww...','.ww..ww..','..ww..ww.','...ww..ww','...ww..ww','..ww..ww.','.ww..ww..','ww..ww...','.........'],'#d98a1f')}
for k,(g,col) in icon.items():
    c=np.array(hexc(col));mk=lambda f:'#%02x%02x%02x'%tuple(int(min(255,v*f)) for v in c)
    rows=[list(r) for r in frame]
    for y,r in enumerate(g):
        for x,ch in enumerate(r):
            if ch=='w':rows[y+3][x+3]='w'
    grid('i_'+k,[''.join(r) for r in rows],{'k':'#12101e','b':'#ffe9a8','l':'#fff8dc','d':'#c98f3a','f':mk(.95),'w':'#ffffff'},'wb')
# short-lived powers: round charms, so they never look like the square permanent ones
def charm(name,g,col):
    c=np.array(hexc(col));mk=lambda f,add=0:tuple(int(min(255,v*f+add)) for v in c);n=19;im=np.zeros((n,n,4),np.uint8);nm=np.zeros((n,n,4),np.uint8);nm[:]=(128,128,0,255)
    for y in range(n):
        for x in range(n):
            r=math.hypot(x-9,y-9)
            if r<=9.4:
                q=(18,14,34) if r>8.4 else (255,255,255) if r>7.2 and x+y<18 else mk(.8,60) if r>7.2 else mk(.55+.35*(1-y/18))
                im[y,x]=(*q,255);nm[y,x,2]=90 if 7.2<r<=8.4 else 0
    for y,row in enumerate(g):
        for x,ch in enumerate(row):
            if ch=='w':im[y+5,x+5]=(255,255,255,255);nm[y+5,x+5,2]=90
    F[name]=(im,nm)
charm('x_star',['....w....','....w....','...www...','wwwwwwwww','.wwwwwww.','..wwwww..','..wwwww..','.www.www.','.w.....w.'],'#ffb020')
charm('x_petal',['...www...','...www...','.w..w..w.','www...www','wwww.wwww','www...www','.w..w..w.','...www...','...www...'],'#ff5f95')
charm('x_mirror',['..wwwww..','.w.....w.','w.......w','w..www..w','...www...','....w....','....w....','...www...','.........'],'#35b8e8')
charm('x_fire',['....w....','...ww....','...www...','..wwww.w.','.wwwwwww.','.www.www.','.ww...ww.','.ww...ww.','..ww.ww..'],'#f0481f')
charm('x_bolt',['.....ww..','....ww...','...ww....','..wwwwww.','.....ww..','....ww...','...ww....','..ww.....','..w......'],'#b65cf0')
charm('x_ice',['....w....','.w..w..w.','..w.w.w..','...www...','wwwwwwwww','...www...','..w.w.w..','.w..w..w.','....w....'],'#4a8cf5')
charm('x_slow',['wwwwwwwww','.w.....w.','..w...w..','...w.w...','....w....','...w.w...','..w.w.w..','.w.www.w.','wwwwwwwww'],'#2aa58c')
charm('x_twin',['.w.....w.','www...www','www...www','.w.....w.','....w....','...www...','..wwwww..','...www...','...w.w...'],'#7fae2a')
charm('x_nova',['w...w...w','.w..w..w.','..w...w..','....w....','ww.www.ww','....w....','..w...w..','.w..w..w.','w...w...w'],'#e8e0f5')
grid('petal',['..kkk..','.kpppk.','kplllpk','kplwlpk','kplllpk','.kpppk.','.kpppk.','..kpk..','...k...'],{'k':'#6b1440','p':'#ff5f95','l':'#ffa8c4','w':'#ffffff'},'l')
grid('ember',['...o...','..oyo..','.oywyo.','oywwwyo','oywwwyo','.oywyo.','..ooo..'],{'o':'#ff5a1f','y':'#ffc23d','w':'#fff6d0'},'oyw')
grid('icicle',['...k...','..kwk..','..kwk..','.kcwck.','.kcwck.','.kcwck.','.kbcbk.','..kbk..','..kbk..','...k...'],{'k':'#183a80','w':'#ffffff','c':'#a5e4ff','b':'#4a8cf5'},'c')
grid('shard',['...k...','..kwk..','.kwlck.','kwllcdk','kwlccdk','.klcdk.','..kdk..','...k...'],{'k':'#0c2a3a','w':'#ffffff','l':'#aefff0','c':'#4fdcd6','d':'#23889c'},'wlc')
grid('eye',['...kkkkk...','.kkwwwwwkk.','kwwwwwwwwwk','kwwwwwwwwwk','kwwwwwwwwwk','.kkwwwwwkk.','...kkkkk...'],{'k':'#5c1038','w':'#fff6e4'})
grid('iris',['.kkk.','kkrkk','krwrk','kkrkk','.kkk.'],{'k':'#2a0820','r':'#ff3d7a','w':'#ffffff'},'rw')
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
z3=noise(16,8);tile('dirt','bark',lambda x,y:1.+z3[y,x]*2.4 if y>3+(x*5%3) else ('pine',1.4+z3[y,x]*2))
tile('wood','wood',lambda x,y:2.2+(noise(16,4)[y//3,x]-.5)*2-(x%8==7)*1.2);tile('roof','black',lambda x,y:(3.4 if x%4==1 else 2 if x%4<3 else .6)-(y%8==7)*1.4)
tile('plank','bark',lambda x,y:2.6+(noise(16,6)[y//4,x]-.5)*2.2-(y%4==3)*1.6)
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
