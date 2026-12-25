// complétion d'image par recherche de morceaux (PatchMatch + vote), du grossier au fin
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
#define P 4
static uint32_t S=12345; static inline uint32_t R(){S^=S<<13;S^=S>>17;S^=S<<5;return S;}
// I: H*W*3 float, hole: 1 = à remplir, src: 1 = centre de morceau permis (tout le morceau connu), lab: étiquette de zone (même zone exigée)
static inline float dist(const float*I,const float*wt,int W,int y,int x,int v,int u,float best){
  float d=0;for(int j=-P;j<=P;j++){const float*a=I+((y+j)*W+x-P)*3,*b=I+((v+j)*W+u-P)*3;const float*w=wt+(y+j)*W+x-P;
    for(int i=0;i<=2*P;i++){float r=a[3*i]-b[3*i],g=a[3*i+1]-b[3*i+1],c=a[3*i+2]-b[3*i+2];d+=w[i]*(r*r+g*g+c*c);} if(d>best)return d;}
  return d;}
void comble(float*I,const uint8_t*hole,const uint8_t*src,const uint8_t*lab,const float*wt,int*N,int H,int W,int iters,int pm,int init){
  int n=0;for(int y=P;y<H-P;y++)for(int x=P;x<W-P;x++){int k=y*W+x;int t=0;for(int j=-P;j<=P&&!t;j++)for(int i=-P;i<=P;i++)if(hole[k+j*W+i]){t=1;break;} if(t)n++;}
  int*L=malloc(sizeof(int)*(n+1));n=0;for(int y=P;y<H-P;y++)for(int x=P;x<W-P;x++){int k=y*W+x;int t=0;for(int j=-P;j<=P&&!t;j++)for(int i=-P;i<=P;i++)if(hole[k+j*W+i]){t=1;break;} if(t)L[n++]=k;}
  int cnt[8]={0};for(int k=0;k<H*W;k++)if(src[k])cnt[lab[k]&7]++;int*SL[8];for(int c=0;c<8;c++){SL[c]=malloc(sizeof(int)*(cnt[c]+1));cnt[c]=0;}for(int k=0;k<H*W;k++)if(src[k])SL[lab[k]&7][cnt[lab[k]&7]++]=k;
  float*D=malloc(sizeof(float)*H*W);uint8_t*in=calloc(H*W,1);for(int q=0;q<n;q++)in[L[q]]=1;
  if(!init)for(int q=0;q<n;q++){int c=lab[L[q]]&7;N[L[q]]=cnt[c]?SL[c][R()%cnt[c]]:-1;}
  float*A=malloc(sizeof(float)*H*W*4);
  for(int it=0;it<iters;it++){
    for(int q=0;q<n;q++){int k=L[q];int s=N[k];int c=lab[k]&7;if(s<0||!src[s]||lab[s]!=lab[k]){if(cnt[c])N[k]=s=SL[c][R()%cnt[c]];else{N[k]=-1;D[k]=1e30;continue;}}D[k]=dist(I,wt,W,k/W,k%W,s/W,s%W,1e30);}
    for(int p=0;p<pm;p++){int dir=(p&1)?-1:1;
      for(int q0=0;q0<n;q0++){int q=dir>0?q0:n-1-q0;int k=L[q],y=k/W,x=k%W;if(N[k]<0)continue;
        int nb[2]={k-dir,k-dir*W};int of[2]={dir,dir*W};
        for(int e=0;e<2;e++)if(in[nb[e]]&&N[nb[e]]>=0){int s=N[nb[e]]+of[e];int v=s/W,u=s%W;if(v<P||v>=H-P||u<P||u>=W-P||!src[s]||lab[s]!=lab[k])continue;float d=dist(I,wt,W,y,x,v,u,D[k]);if(d<D[k]){D[k]=d;N[k]=s;}}
        int v0=N[k]/W,u0=N[k]%W;for(int r=W>H?W:H;r>=1;r/=2){int v=v0+(int)(R()%(2*r+1))-r,u=u0+(int)(R()%(2*r+1))-r;if(v<P||v>=H-P||u<P||u>=W-P)continue;int s=v*W+u;if(!src[s]||lab[s]!=lab[k])continue;float d=dist(I,wt,W,y,x,v,u,D[k]);if(d<D[k]){D[k]=d;N[k]=s;}}
      }}
    memset(A,0,sizeof(float)*H*W*4);float*T=malloc(sizeof(float)*(n+1));int m=0;for(int q=0;q<n;q++)if(N[L[q]]>=0)T[m++]=D[L[q]];float sg=0;for(int q=0;q<m;q++)sg+=T[q];sg=sg/(m+1)*.7+1;free(T);
    for(int q=0;q<n;q++){int k=L[q];if(N[k]<0)continue;float w=exp(-D[k]/(2*sg))+1e-4;int s=N[k];
      for(int j=-P;j<=P;j++)for(int i=-P;i<=P;i++){int t=k+j*W+i;if(!hole[t]||lab[t]!=lab[k])continue;float g=w*wt[t]*exp(-(i*i+j*j)/8.f);const float*b=I+(s+j*W+i)*3;float*a=A+t*4;a[0]+=g*b[0];a[1]+=g*b[1];a[2]+=g*b[2];a[3]+=g;}}
    for(int k=0;k<H*W;k++)if(hole[k]&&A[4*k+3]>0)for(int c=0;c<3;c++)I[3*k+c]=A[4*k+c]/A[4*k+3];
  }
  free(L);for(int c=0;c<8;c++)free(SL[c]);free(D);free(in);free(A);}
