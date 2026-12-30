"""쿠키 클리커 그림: python3 tools/bakery.py → cookies.png(64칸) build.png(48칸) things.png(32칸)"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from px import *
C_=Sheet(64); B_=Sheet(48); T_=Sheet(32)
def chip(s,x,y,r=3.2,c='choc'): s.part(ell(x,y,r,r*.85),c,3)
@C_
def cookie(s):
    m=ell(32,32,28.5)&~ell(57,13,7.5)&~ell(49,6,6)&~ell(61,24,5); s.part(m,'bun',22); [s.fill(ell(x,y,1.2),RM['bun'][1]) for x,y in((20,30),(41,42),(26,52),(47,27),(14,41),(33,21),(38,55))]; [chip(s,x,y,r) for x,y,r in((20,19,4),(34,13,3.4),(41,30,4.2),(25,36,4),(13,33,3),(35,46,4.4),(50,41,3.4),(21,50,3.2),(48,52,2.6))]
@C_
def donut(s):
    s.part(ell(32,33,28.5,27.5)&~ell(32,30,8,7),'bun',14); s.part((blob((5,32),(8,15),(22,5),(42,5),(56,16),(59,33),(54,42),(48,38),(42,47),(35,41),(27,48),(20,41),(12,45)))&~ell(32,30,10,9),'pnk',12)
    rng=np.random.default_rng(4); 
    for i in range(34):
        a=rng.uniform(0,6.28); r=rng.uniform(14,23); x,y=32+r*np.cos(a),29+r*.86*np.sin(a); d=rng.uniform(0,3.14); s.fill(stroke([(x-1.6*np.cos(d),y-1.6*np.sin(d)),(x+1.6*np.cos(d),y+1.6*np.sin(d))],.8),RM[('gld','blu','wht','grn','pur')[i%5]][3 if i%5!=2 else 5])
@C_
def moon(s): s.part(ell(32,32,28.5),'crm',24); [ (s.part(ell(x,y,r),'crm',r,-.14)) for x,y,r in((21,20,6),(42,16,4),(46,36,7),(24,43,5),(36,52,4),(12,34,3.4),(34,29,3))]; s.eyes(26,38,34,w=2,h=3,c=(120,90,60)); s.fill(stroke([(28,40),(32,42),(36,40)],.7),RM['crm'][0]); s.fill(ell(20.5,38,2.4,1.4)|ell(43.5,38,2.4,1.4),(255,170,150))
@C_
def cake(s):
    s.part(ell(32,54,29,8),'wht',5); s.part(blob((7,34),(57,34),(56,52),(44,58),(20,58),(8,52)),'crm',10); s.fill(blob((7,45),(20,47),(44,47),(57,45),(56,49),(44,52),(20,52),(8,49)),RM['red'][3]); s.part(blob((6,34),(12,25),(32,21),(52,25),(58,34),(55,42),(49,38),(43,44),(36,39),(28,45),(21,39),(14,43),(9,39)),'pnk',8); [(s.part(ell(x,y,5.4,6),'red',5),s.px(RM['gld'][4],(x-2,y),(x+1,y-2),(x+2,y+2)),s.part(poly((x-4,y-5),(x,y-8),(x+4,y-5),(x,y-3)),'grn',2)) for x,y in((18,24),(46,24),(32,20))]; s.part(box(31,4,33,14),'ice',1); s.part(blob((32,-1),(35,3),(32,6),(29,3)),'lav',2,.3)
@C_
def earth(s): s.part(ell(32,32,28.5),'blu',24); [s.part(blob(*p)&ell(32,32,28),'grn',7) for p in(((12,14),(28,7),(34,16),(26,26),(20,30),(8,28)),((24,36),(36,38),(34,52),(27,58),(22,48)),((42,14),(54,16),(59,30),(54,42),(44,38),(40,26)))]; [s.fill(stroke(p,1.8),RM['wht'][4]) for p in([(10,38),(20,40),(28,38)],[(34,10),(44,9),(50,12)],[(40,47),(50,48),(55,44)])]
@C_
def gem(s): 
    P=[(14,8),(50,8),(62,25),(32,60),(2,25)]; s.part(poly(*P),'pur',10); f=lambda c,*p: s.fill(poly(*p),RM['pur'][c]); f(4,(14,8),(24,25),(2,25)); f(5,(14,8),(32,8),(24,25)); f(3,(32,8),(40,25),(24,25)); f(4,(32,8),(50,8),(40,25)); f(2,(50,8),(62,25),(40,25)); f(3,(2,25),(24,25),(32,60)); f(4,(24,25),(40,25),(32,60)); f(1,(40,25),(62,25),(32,60)); s.fill(stroke([(17,12),(12,20)],1),W); s.fill(ell(28,31,2.4,4,.3),W)
@B_
def hand(s): s.part(blob((14,24),(18,20),(18,6),(21,2),(25,3),(26,18),(33,18),(38,21),(40,28),(37,40),(28,45),(19,42),(12,33)),'wht',8); [s.fill(stroke([(x,20),(x,28)],.6),RM['wht'][1]) for x in(26,31,35)]; s.part(blob((19,41),(37,38),(38,46),(19,46)),'red',4)
@B_
def granny(s):
    s.part(ell(19,43,3.6,2.6),'pur',2); s.part(ell(29,43,3.6,2.6),'pur',2); s.part(blob((15,31),(13,41),(24,43),(35,41),(33,31),(24,29)),'pnk',6); s.fill(box(19,33,29,42),W); s.part(ell(24,7,6,5),'gry',5,.15); s.part(ell(24,20,13.5,12),'gry',9,.12); s.part(ell(24,23,11,9.5),'skn',8); s.eyes(19,29,23,w=2.2,h=2.8,c=(90,60,60)); [s.fill((ell(x,23,4.2,4)&~ell(x,23,3.3,3.1)),RM['gld'][3]) for x in(19,29)]; s.fill(ell(15.5,28,1.8,1)|ell(32.5,28,1.8,1),(255,150,130)); s.px((150,50,60),(22,29),(23,30),(24,30),(25,29)); s.part(ell(36,36,6,5),'bun',4); s.px(RM['choc'][1],(34,35),(37,34),(38,37),(35,38))
@B_
def farm(s): s.part(rbox(3,32,45,45,2),'brn',5); [s.fill(box(4,y,44,y),RM['brn'][1]) for y in(36,40)]; [(s.part(stroke([(x,37),(x+d,15)],.8),'gld',1),[s.part(ell(x+d*(1-i*.16)+q*2.4,15+i*4,2,2.6,q*.6),'gld',2) for i in range(4) for q in(-1,1)],s.part(ell(x+d,12,1.8,3),'gld',2)) for x,d in((9,-2),(18,0),(29,1),(39,3))]
@B_
def mine(s): s.part(blob((2,45),(6,26),(16,12),(27,5),(38,16),(45,30),(46,45)),'gry',12); s.part(blob((13,45),(13,30),(24,22),(35,30),(35,45)),'brn',4); s.fill(blob((16,45),(16,32),(24,26),(32,32),(32,45)),INK); [s.part(poly((x,y-4),(x+4,y),(x,y+4),(x-4,y)),c,2) for x,y,c in((11,24,'ice'),(38,27,'pnk'),(26,14,'gld'))]; s.part(rbox(17,37,31,44,1),'red',3); [s.part(ell(x,36,3,2.4),'bun',2) for x in(20,24,28)]; s.part(ell(20,45,2),'blk',1); s.part(ell(28,45,2),'blk',1)
@B_
def factory(s): [s.part(box(x,8+i*3,x+6,26),'red',3) for i,x in enumerate((6,16))]; [s.part(ell(x,y,r),'wht',r) for x,y,r in((10,5,3.6),(15,2,2.6),(20,8,3))]; s.part(poly((3,45),(3,25),(14,18),(14,25),(26,18),(26,25),(38,18),(38,25),(45,25),(45,45)),'blu',6); [s.fill(rbox(x,30,x+6,35,1),RM['gld'][4]) for x in(7,17,27)]; s.part(rbox(34,30,43,45,1),'brn',3); s.part(ell(20,41,8,4),'gry',3); s.part(ell(20,38,4),'bun',3)
@B_
def bank(s): s.part(poly((3,18),(24,3),(45,18)),'wht',6); s.part(ell(24,13,4),'bun',3); s.part(box(5,18,43,22),'crm',2); [s.part(rbox(x,22,x+5,39,1),'wht',2) for x in(7,16,27,36)]; s.fill(box(12,22,15,38)|box(21,22,26,38)|box(32,22,35,38),RM['nit'][1]); s.part(box(4,39,44,42),'crm',2); s.part(box(2,42,46,46),'crm',2)
@B_
def temple(s): s.part(poly((24,1),(33,14),(15,14)),'gld',4); s.part(poly((12,14),(36,14),(41,24),(7,24)),'red',5); s.part(poly((7,24),(41,24),(46,35),(2,35)),'red',5); [s.fill(box(a,y,b,y+1),RM['gld'][3]) for a,b,y in((12,36,14),(7,41,24),(2,46,34))]; s.part(box(9,36,39,45),'crm',4); s.fill(blob((18,46),(18,40),(24,36),(30,40),(30,46)),INK); s.fill(ell(24,43,3),RM['gld'][4]); [s.part(box(x,36,x+3,45),'red',1) for x in(10,35)]
def fist(s,r): s.part(blob((6,14),(9,8),(25,8),(28,14),(27,23),(21,27),(10,26),(6,21)),r,6); [s.fill(stroke([(x,9),(x,16)],.5),RM[r][0]) for x in(12,17,22)]; s.part(blob((5,16),(15,15),(18,18),(14,21),(6,21)),r,3)
@T_
def c1(s): fist(s,'skn')
@T_
def c2(s): fist(s,'gry')
@T_
def c3(s): fist(s,'gld'); [s.px(W,(x,y),(x-1,y),(x+1,y),(x,y-1),(x,y+1)) for x,y in((27,5),(4,7))]
@T_
def c4(s): s.part(ell(14,19,10.5),'blk',8); s.part(rbox(19,7,24,12,1),'gry',2); s.part(stroke([(22,8),(25,4),(28,5)],.8),'brn',1); s.part(star(28,5,4,1.8,8),'lav',2,.3); s.eyes(11,18,19,w=2,h=2.6,glow=(255,236,116))
@T_
def c5(s): s.part(poly((19,1),(6,18),(14,18),(10,31),(26,12),(17,12),(23,1)),'gld',4,.08)
@T_
def c6(s): s.part(star(16,16,15,6,9,-80),'pur',5,.1); s.part(ell(16,16,6),'lav',5,.3); s.fill(ell(15,15,2.6),W)
@T_
def candle(s): s.part(box(12,12,19,27),'crm',4); s.part(ell(15.5,28,9,3),'gld',3); s.part(blob((15.5,1),(19,7),(15.5,11),(12,7)),'lav',3,.3)
@T_
def coffee(s): s.part((ell(24,19,5.5)&~ell(24,19,3)),'wht',2); s.part(blob((5,12),(24,12),(22,26),(7,26)),'wht',5); s.fill(ell(14.5,12.6,8,2),RM['choc'][2]); s.part(ell(15,28,13,2.6),'red',2); s.fill(stroke([(11,8),(10,5),(12,2)],.6)|stroke([(17,8),(19,5),(17,2)],.6),RM['wht'][3],False)
@T_
def books(s): [s.part(rbox(x,30-h,x+6,29,1),c,2) for x,h,c in((3,24,'red'),(10,20,'blu'),(17,26,'grn'))]; s.part(poly((24,9),(29,8),(31,29),(26,30)),'gld',2)
@T_
def teddy(s): [s.part(ell(x,6,4),'brn',3) for x in(8,24)]; s.part(ell(16,26,8,6),'brn',4); s.part(ell(16,13,11,9.5),'brn',8); s.part(ell(16,17,4.6,3.6),'crm',3); s.eyes(11,21,12,w=1.8,h=2.4,c=(60,30,30)); s.fill(ell(16,15.5,1.8,1.2),INK); s.part(ell(6,24,3),'brn',2); s.part(ell(26,24,3),'brn',2)
@T_
def bread(s): s.part(blob((3,14),(7,5),(16,8),(25,5),(29,14),(26,18),(26,28),(6,28),(6,18)),'bun',7); s.fill(rbox(8,15,24,26,1),RM['crm'][4]); [s.px(RM['crm'][3],(x,y)) for x,y in((11,18),(17,21),(21,17),(13,24))]
@T_
def croissant(s): s.part(blob((2,22),(5,12),(13,6),(22,7),(29,14),(30,24),(25,20),(20,17),(12,17),(7,23)),'bun',5); [s.fill(stroke(p,.6),RM['bun'][1]) for p in([(8,11),(10,19)],[(14,7),(14,17)],[(21,8),(19,17)],[(27,13),(24,19)])]
@T_
def cupcake(s): s.part(poly((7,17),(25,17),(22,30),(10,30)),'blu',4); [s.fill(stroke([(x,18),(x+d,29)],.5),RM['blu'][1]) for x,d in((12,1),(16,0),(20,-1))]; s.part(ell(16,16,11,4.6),'pnk',4); s.part(ell(16,11,8,4),'pnk',4); s.part(ell(16,7,4.6,3.4),'pnk',3); s.part(ell(16,3.6,2.6),'red',2)
@T_
def baguette(s): s.part(stroke([(5,27),(16,16),(27,5)],4.4),'bun',5); [s.fill(stroke([(x,y),(x+5,y+1)],.9),RM['crm'][4]) for x,y in((6,21),(11,16),(16,11),(21,6))]
@T_
def slice(s): s.part(poly((3,16),(28,9),(29,24),(3,29)),'crm',4); s.part(poly((3,16),(16,5),(28,9)),'pnk',3); s.fill(poly((3,21),(29,15),(29,17),(3,24)),RM['red'][3]); s.part(ell(17,6,3.2),'red',3)
@T_
def sun(s): s.part(star(16,16,15.5,9.5,10),'org',4); s.part(ell(16,16,9),'gld',7,.08); s.eyes(13,19,15,w=1.4,h=2,c=(120,60,20)); s.px((180,70,30),(15,19),(16,19)); s.px((255,150,110),(10,18),(22,18))
@T_
def wheat(s): [(s.part(stroke([(16,31),(16+d*.4,18),(16+d,8)],.8),'gld',1),[s.part(ell(16+d*(1-i*.14)+q*2,8+i*3.4,1.7,2.3,q*.6),'gld',2) for i in range(4) for q in(-1,1)],s.part(ell(16+d,4.5,1.6,2.8),'gld',2)) for d in(-8,8,0)]
@T_
def butterfly(s): [ (s.part(ell(16+q*7.5,11,6.4,7,q*.4),'pur',4),s.part(ell(16+q*6,21,5,5),'pnk',4),s.fill(ell(16+q*8,11,2.4),RM['gld'][4])) for q in(-1,1)]; s.part(ell(16,16,1.8,8),'blk',2); s.fill(stroke([(15,8),(12,3)],.5)|stroke([(17,8),(20,3)],.5),INK,False)
@T_
def sunflower(s): s.part(box(15,18,16,30),'grn',1); s.part(ell(21,25,4,2),'grn',2); s.part(star(16,11,10.5,6,11),'gld',3,.05); s.part(ell(16,11,4.6),'choc',3)
@T_
def cloud(s): s.part(ell(9,20,7,6)|ell(17,14,8.5,8)|ell(24,20,6.5,6)|box(9,18,24,25),'wht',7,.08)
@T_
def gear(s): s.part((star(16,16,15,11.5,8,0)|ell(16,16,12))&~ell(16,16,4.6),'gry',5)
@T_
def smoke(s): [s.part(ell(x,y,r),'gry',r,.05) for x,y,r in((10,22,7),(20,19,8),(14,11,6),(23,8,4.4))]
@T_
def bolt(s): s.part(poly((6,8),(11,3),(21,3),(26,8),(26,11),(6,11)),'gry',3); s.part(box(12,11,20,29),'gry',3); [s.fill(stroke([(12,y+1),(20,y)],.6),RM['gry'][1]) for y in(14,18,22,26)]
@T_
def crane(s): s.part(box(7,6,11,30),'gld',2); [s.fill(stroke([(7,y),(11,y+4)],.4),RM['gld'][1]) for y in(9,14,19,24)]; s.part(box(2,5,29,8),'gld',2); s.part(poly((9,1),(13,5),(5,5)),'gld',1); s.fill(box(24,8,24,16),INK,False); s.part(ell(24,20,4.6),'bun',3); s.px(RM['choc'][1],(23,19),(25,21),(26,18))
@T_
def crate(s): s.part(rbox(3,5,28,29,1),'bun',5); s.fill(box(4,12,27,12)|box(4,21,27,21)|box(9,6,9,28)|box(22,6,22,28),RM['bun'][1])
@T_
def stars(s): s.part(star(16,16,14,6),'gld',4,.06)
@T_
def crescent(s): s.part(ell(15,16,13.5)&~ell(22,12,11.5),'gld',5,.08)
@T_
def saturn(s): s.part(ell(16,16,9.5),'org',7); s.part((ell(16,17,15.4,4.4,-.25)&~ell(16,17,12,2.6,-.25))&~((Y<16)&ell(16,16,9.5)),'crm',2,.1)
@T_
def ufo(s): s.part(blob((9,14),(11,6),(16,3),(21,6),(23,14)),'ice',5); s.part(ell(16,17,15,5.6),'gry',4); [s.fill(ell(x,18,1.6,1.2),RM[c][3]) for x,c in((6,'red'),(12,'gld'),(20,'grn'),(26,'blu'))]; s.fill(poly((10,23),(22,23),(26,31),(6,31)),RM['gld'][4],False)
@T_
def spark(s): s.part(star(16,16,14,3.4,4),'ice',3,.15)
@T_
def shieldk(s): s.part(blob((4,5),(16,2),(28,5),(27,19),(16,30),(5,19)),'blu',5); s.part(ell(16,14,6),'bun',4); s.px(RM['choc'][1],(14,12),(18,13),(15,17),(19,16))
@T_
def lock(s): s.part((ell(16,12,8)&~ell(16,12,4.6))|box(8,12,11,17)|box(20,12,23,17),'gry',2); s.part(rbox(5,15,26,29,2),'gld',5); s.fill(ell(16,21,2.4)|box(15,21,17,26),INK)
@T_
def thief(s): s.part(ell(16,17,12,11),'skn',8); s.part(blob((3,15),(5,6),(16,3),(27,6),(29,15)),'blk',5); s.fill(rbox(4,14,28,20,2),INK); s.eyes(11,21,17,w=2,h=2.4,glow=(255,250,220)); s.fill(stroke([(12,24),(17,26),(22,23)],.7),(110,30,50))
if __name__=='__main__':
    os.makedirs('img',exist_ok=True); print(C_.save('img/cookies.png'),B_.save('img/build.png'),T_.save('img/things.png'))
    a=[]
    for n in('cookies','build','things'): preview(f'img/{n}.png',f'/tmp/v/{n}.png'); a.append(Image.open(f'/tmp/v/{n}.png'))
    c=Image.new('RGB',(max(i.width for i in a),sum(i.height for i in a)),'white'); y=0
    for i in a: c.paste(i,(0,y)); y+=i.height
    c.save('/tmp/v/bk.png')
