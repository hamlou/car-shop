from PIL import Image
import numpy as np, io, os, glob
from concurrent.futures import ThreadPoolExecutor
W='w/'; D='f/'; T=96
Y,X=np.mgrid[0:T,0:T]*(1/(T-1)); sm=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
def split(n):
    i=int(n[:4]); a=np.asarray(Image.open(W+n)); al=a[...,3].astype(np.float32); sh=(a[...,:3].max(2)<7)&(al<218)
    o=a.copy(); o[...,3]=np.where(sh|(al<10),0,a[...,3]); o[o[...,3]==0]=0
    def small(x): return np.asarray(Image.fromarray(x.astype(np.float32)).resize((T,T),Image.BOX))
    w=small(sh*1.); s=small(al*sh)/np.maximum(w,.02); s[w<.02]=0
    # carry the shadow under the object so no gap shows at its edge
    k=w.copy(); v=s*w
    for _ in range(4):
        p=np.pad(v,1,mode='edge'); q=np.pad(k,1,mode='edge'); nv=sum(p[1+y:T+1+y,1+x:T+1+x] for y in(-1,0,1) for x in(-1,0,1))/9; nk=sum(q[1+y:T+1+y,1+x:T+1+x] for y in(-1,0,1) for x in(-1,0,1))/9; e=nv/np.maximum(nk,1e-3); s=np.where(w<.5,np.where(nk>.01,e,0),s); k=np.maximum(k,nk*.8); v=s*k
    whole=i>=1000 or i<8 or i>126; f=sm(X/.34)*sm((1-Y)/.16)*(sm((1-X)/.11) if whole else 1)
    return Image.fromarray(o),np.clip((soft(soft(s))*f-5)*1.03,0,255)
def soft(s): p=np.pad(s,1,mode='edge'); return sum(p[1+y:T+1+y,1+x:T+1+x]*(2-abs(y))*(2-abs(x)) for y in(-1,0,1) for x in(-1,0,1))/16
def enc(im,s,q): f=io.BytesIO(); im.resize((s,s),1).save(f,'webp',quality=q,alpha_quality=80,method=4); return f.getvalue()
def one(n):
    im,s=split(n); np.save(W+n[:4]+'.npy',s.astype('uint8')); open(D+'a/'+n[:4]+'.webp','wb').write(enc(im,960,66))
    if int(n[:4])%2==0 or int(n[:4])>=1000: open(D+'b/'+n[:4]+'.webp','wb').write(enc(im,720,62))
if __name__=='__main__':
    for k in 'ab': os.makedirs(D+k,exist_ok=True)
    A=sorted(os.path.basename(f) for f in glob.glob(W+'*.png')); assert len(A)==165,len(A)
    with ThreadPoolExecutor(4) as x: list(x.map(one,A))
    S=np.zeros((T*13,T*13),'uint8')
    for k in range(166):
        i=k if k<142 else 858+k; i=0 if i==1000 else i; r,c=divmod(k,13); S[r*T:r*T+T,c*T:c*T+T]=np.load(f'{W}{i:04d}.npy')
    Image.fromarray(S).save(D+'shadow.webp',quality=96,method=6); print('shadow',os.path.getsize(D+'shadow.webp')//1000,'KB')
    for k in 'ab': q=glob.glob(D+k+'/*.webp'); print(k,len(q),round(sum(map(os.path.getsize,q))/1e6,2),'MB')
