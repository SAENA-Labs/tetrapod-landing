"""Periodic material swatches and UV atlases, generated in memory for Blender."""
import math as m
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFont


def fabric(name):
    rng = np.random.default_rng(84)
    n = 384
    y, x = np.indices((n,n))
    wave = lambda p: np.sin(p*m.tau/n)
    noise = lambda sigma: rng.normal(0, sigma, (n,n))
    if name == 'oak':
        # Periodic open-pore white oak grain, growth bands and rays.
        z = y + 3*wave(x) + 5*wave(y*3) + 1.5*wave(x*3+y)
        tone = 231 + noise(3) + 4*wave(z*31) + 7*wave(z*12)
        tone -= 17*np.maximum(0, wave(z*19 + 3*wave(x*2)))**9
        tone += 6*wave(z*97) + noise(4) * np.maximum(0,wave(4*x))**4
    elif name == 'paint':
        tone = 243 + noise(2.7) + 2*wave(x*7+y*11)
    elif name == 'plastic':
        tone = 238 + noise(6) + 3*wave(x*81+y*77)
    elif name == 'leather':
        tone = 233 + noise(5) - 9*np.maximum(0,wave(x*37+3*wave(y*15)))**6
    elif name == 'silver':
        tone = 239 + noise(3) + rng.normal(0, 5, (n,1))
    elif name == 'cotton':
        # 20 cm tile, fine twill with low-contrast warp and weft.
        tone = 243 + 5*wave(x*93) + 4*wave(y*99) + 4*wave((x+y)*42) + noise(3)
    elif name == 'weave':
        tone = 217 + 12*wave(x*96) + 11*wave(y*96) + noise(7)
    elif name == 'broadloom':
        # Clipped wool pile with subtle variation in the direction of the nap.
        tone = 227 + noise(16) + 5*wave(x*113+y*2) + 3*wave(x*3-y*5)
        tone -= 11*np.maximum(0, wave(y*81+wave(x*5)*3))**9
    elif name == 'carpet':
        tone = 198 + noise(14) + np.where(((x//96+y//96)%2)==0,
                    wave(x*96)*12 + wave(x*9)*7, wave(y*96)*12 + wave(y*9)*7)
        tone -= np.where((x%96==0)|(y%96==0),18,0)
    elif name == 'terrazzo':
        tone = 235 + noise(5) - rng.binomial(1,.045,(n,n))*rng.uniform(8,77,(n,n))
    else:
        tone = 224 + noise(11)
    pixels = np.clip(tone,0,255).astype('uint8')
    return Image.fromarray(np.repeat(pixels[:,:,None],3,axis=-1))


def texture(name):
    sizes = {'keys':(1024,384), 'servers':(1024,1024), 'grate':(96,96),
             'numbers':(512,512),'displays':(1280,720),'page':(384,512),
             'floor':(384,384),'labels':(512,128),'blueprint':(512,704),
             'readout':(512,256)}
    if name not in sizes:
        return fabric(name)
    width,height = sizes[name]
    im = Image.new('RGB',(width,height),'#181e27')
    draw = ImageDraw.Draw(im)
    rand = random.Random(1908)

    def rect(x,y,w,h,c,r=0):
        if r:
            draw.rounded_rectangle((x,y,x+w-1,y+h-1),r,'#'+c)
        else:
            draw.rectangle((x,y,x+w-1,y+h-1),'#'+c)

    def text(x,y,s,c,f=12):
        draw.text((x,y), s, font=ImageFont.load_default(size=f),fill='#'+c,anchor='mm')

    def grid(x,y,w,h,step,bg,light,dark):
        rect(x,y,w,h,bg)
        for j in range(0,h-step//2,step):
            for i in range(0,w-step//2,step):
                p = x+i+(j//step%2)*step//2
                rect(p,y+j+1,step//2,step//2+1,light,1)
                rect(p,y+j,step//2,step//2+1,dark,1)

    if name=='grate':
        grid(0,0,96,96,6,'3a414d','747e8d','060911')
    elif name=='servers':
        # Eight half-rack spans. Each includes ten 1U intervals.
        for c in range(8):
            x,y = c%4*256, c//4*512
            row = 0
            while row<10:
                count = min(10-row,rand.choice((1,2,2,2,3,4)))
                h = count*50
                pos = y+6+row*50
                rect(x,pos,256,h-2,'10141a')
                rect(x+6,pos+2,244,h-6,'3a414e')
                rect(x+6,pos+4,244,h-9,'252d38')
                for rail in (x+7,x+231):
                    rect(rail,pos+6,18,h-14,'454d59',3)
                    rect(rail+2,pos+9,13,h-20,'222735',3)
                    for dy in (15,h-19):
                        rect(rail+6,pos+dy,6,6,'8898ad',3)
                        rect(rail+7,pos+dy+2,4,2,'282c36')
                if count==1:
                    for k in range(12):
                        u=x+30+k*16
                        rect(u,pos+11,13,20,'c1c5cd')
                        rect(u+1,pos+13,11,16,'11141c')
                        rect(u+3,pos+14,7,4,'5a5d61')
                        rect(u+5,pos+34,4,4,rand.choice(('83d7a1','ffb963','393f4a')))
                elif rand.random()>.42:
                    for k in range(5):
                        u=x+28+k*40
                        rect(u,pos+6,39,h-15,'070a11',2)
                        rect(u+2,pos+10,35,h-25,'333c49',1)
                        grid(u+4,pos+12,30,h-52,6,'404958','8894a2','090c12')
                        rect(u+4,pos+h-41,30,21,'111822',2)
                        rect(u+8,pos+h-37,23,12,'5e697a',1)
                        rect(u+11,pos+h-35,17,8,'d4d3c7')
                        for line in range(4):
                            rect(u+13+line*3,pos+h-34,1,6,'353843')
                else:
                    grid(x+28,pos+6,200,h-13,7,'323a47','707e91','050910')
                    rect(x+45,pos+h//2-13,48,25,'202733',4)
                    rect(x+48,pos+h//2-10,42,19,'ccd1ce',2)
                    text(x+69,pos+h//2,str(300+c*10+row),'273248',13)
                row+=count
    elif name=='floor':
        rect(0,0,384,384,'434c59')
        rect(2,2,378,378,'e4e8ed')
        rect(3,3,378,378,'a7b0bc')
        for i in range(12500):
            rect(rand.randrange(4,379),rand.randrange(4,379),1,1,rand.choice(('858f9d','bac5d1')))
        for x in (11,372):
            for y in (11,372):
                rect(x-3,y-3,6,6,'687380',3)
                rect(x-2,y,4,1,'cfd8da')
    elif name=='numbers':
        for i in range(32):
            x,y=i%4*128,i//4*64
            rect(x+2,y+2,124,60,'e1e9f7',4)
            rect(x+7,y+7,6,50,'745dc5' if i==0 else '445365')
            text(x+70,y+31,f"{i+1:02d}",'18212c',50)
    elif name=='labels':
        rect(0,0,512,128,'f1eee5')
        for i in range(12,356,5):
            rect(i,12,rand.randint(1,4),104,'15222a')
        rect(370,15,126,98,'232f3e')
        rect(382,27,102,21,'c0cbd5')
        for j in range(4):
            rect(382,60+11*j,rand.randint(55,100),4,'89989b')
    elif name=='readout':
        rect(0,0,512,256,'0e1629')
        rect(10,12,492,232,'172234',4)
        rect(10,12,8,232,'84d5eb')
        for x in range(5):
            text(72+x*94,56,f'{x+1:02d}','a6c8ea',33)
            for j in range(4):
                rect(43+x*94,100+30*j,56,16,rand.choice(('2c4056','82e7bc','9ccff8')),3)
    elif name=='keys':
        rect(0,0,1024,384,'b1b4b1')
        for j,letters in enumerate(('0123456789++++++','•1234567890-=•','•QWERTYUIOP[]•',
                                    '•ASDFGHJKL;••','•ZXCVBNM,./•','••• ••••')):
            units = [2 if l=='•' else 6 if l==' ' else 1 for l in letters]
            step = 1000/sum(units)
            x=12
            for unit,letter in zip(units,letters):
                w=step*unit
                rect(x,10+j*61,w-3,58,'545961',7)
                rect(x+1,11+j*61,w-5,52,'f4f3ee',6)
                if letter not in '•+ ':
                    text(x+w/2,38+j*61,letter,'333d47',19)
                x+=w
    elif name=='displays':
        for i in range(4):
            x,y=i%2*640,i//2*360
            dark=i in (1,3)
            bg='151b2a' if dark else 'eeedef'
            paper='222f44' if dark else 'ffffff'
            fg='adc0d7' if dark else '8791a1'
            accent=('7957d1','66bdc4','546ba1','958ce8')[i]
            rect(x,y,640,360,bg)
            rect(x,y,95,360,'293348')
            rect(x+10,y+13,25,22,accent,4)
            for j in range(9):
                rect(x+12,y+53+23*j,rand.randrange(30,66),5,'8392ae',2)
            rect(x+112,y+19,128,10,fg)
            rect(x+539,y+13,81,20,accent,5)
            for j in range(3):
                t=x+110+172*j
                rect(t,y+48,164,124,paper,5)
                rect(t+13,y+60,73,6,fg)
                for k in range(11):
                    amount=rand.randrange(10,77)
                    rect(t+13+k*13,y+155-amount,9,amount,accent if k in (3,7) else fg,2)
            rect(x+110,y+185,508,160,paper,5)
            for j in range(7):
                rect(x+125,y+197+j*21,8,8,accent,3)
                for k in range(4):
                    rect(x+144+k*115,y+199+j*21,rand.randrange(46,97),5,fg,1)
    else:
        rect(0,0,width,height,'f9f7f1')
        rect(26,34,165,21,'263042')
        for j in range(8):
            rect(26,74+j*9,rand.randrange(238,width-54),3,'7c828a')
        for j in range(10):
            rect(26,360+j*12,rand.randrange(220,width-54),4,'737b8d')
        for k in range(14):
            amount=rand.randrange(25,123)
            rect(26+k*23,309-amount,18,amount,'866cc7' if k%4==0 else '59708a')
        rect(22,308,331,2,'263042')
        if name=='blueprint':
            for j in range(12):
                rect(26,510+j*12,rand.randrange(220,width-54),4,'8894a6')
    return im

