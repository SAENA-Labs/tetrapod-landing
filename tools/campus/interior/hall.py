"""B1 cold aisle with a 4U recess reserved for the interactive Mini Box."""
from geometry import *


def patch(y, style=0, count=4):
    box((0,y,-.011),(.479,.044,.026),'292f38','Blackened')
    for i in range(count):
        x = -.176 + .042*i
        dy = y-.115-.017*i if style==0 else y+.125+.008*i
        for p in ((x,y),(.114+.023*i,dy)):
            box((*p,.005),(.026,.019,.021),'080f19','Polymer')
            box((*p,.015),(.017,.013,.014),'939caf','Silver')
        color = ('508ec8','519ab7','395e7d','5fa5ca','8456a7')[i%5]
        curve([(x,y,.015),(x,y,.049),(x+.019,y-.025,.070),(.077,y-.034,.076),
               (.107+i*.023,dy,.056),(.114+.023*i,dy,.013)],.0044,color,'Polymer',3,6)
    for x in (-.227,.225):
        rod((x,y,0),(x,y,.006),.004,'bcc3cd','Chrome')


def bay(number, target=False, closed=False):
    # Origin is the bottom center of the front rails. Equipment sits behind Z=0.
    box((0,.045,-.422),(.567,.09,.825),'12151e','Polymer')
    box((0,1.111,-.787),(.584,2.136,.184),'141b25','Blackened')
    for x in (-1,1):
        box((x*.278,1.14,-.42),(.068,2.174,.845),'27303c','Blackened')
        box((x*.279,1.141,-.002),(.052,2.176,.027),'3c4653','Blackened')
        box((x*.253,1.148,.009),(.006,2.163,.006),'687780','Chrome')
        for y in (.21,1.02,2.028):
            if x>0:
                rod((x*.294,y,.017),(x*.294,y+.079,.017),.008,'1d2531','Blackened',6)
    for y in (.087,2.205):
        box((0,y,-.427),(.597,.107,.886),'252f3d','Blackened')
        box((0,y-.045,.016),(.555,.003,.004),'606878','Chrome')
    box((0,2.263,-.364),(.54,.011,.594),'0e1725','Blackened')
    quad((0,2.27,-.36),.43,.48,'dbedfc','Gasket',(0,0,6,6),floor=True)
    u,v=number%4/4,number//4/8
    quad((0,2.201,.018),.128,.055,'ffffff','Numbers',(u+.002,v+.003,u+.248,v+.122))
    quad((-.279,1.312,.014),.046,.017,'f9f8ef','Marker')
    for j in range(4):
        lo=[.142,.627,1.29,1.723][j]
        hi=[.627,1.11,1.723,2.149][j]
        span=hi-lo
        face=(number*5+j*7)%8
        u,v=face%4/4,face//4/2
        box((0,(lo+hi)/2,-.357),(.484,span,.681),'0f1720','Blackened')
        quad((0,(lo+hi)/2,-.015),.478,span-.002,'eef3ff','Rack',
             (u+.0005,v+.001,u+.2495,v+.499),(3,4))
        box((0,hi-.005,-.007),(.479,.008,.017),'262d36','Blackened')
        # Real strips and latches provide parallax, texture tiles carry fine detail.
        for row in range(4):
            y=lo+(row+.52)*span/4
            x=.173 if row%3==1 else -.189
            box((x,y,-.011),(.066,.017,.012),'1d2731','Blackened')
            for q in range(rng.choice((1,2,3))):
                color,mat=rng.choice([('77daa9','Signal'),('86bafb','Arctic'),
                                      ('988df0','Pulse'),('74dcba','Signal')])
                quad((x-.023+q*.012,y,.046 if closed else -.0035),.005,.004,color,mat)
    if not target:
        box((0,1.20,-.356),(.484,.18,.68),'1f2531','Blackened')
        u=(number%4)*.25
        quad((0,1.20,-.011),.474,.177,'ffffff','Rack',(u,.527,u+.25,.707))
    else:
        # Metal shelves stop at Y=1.11 / 1.29, back plate at Z=-.695.
        box((0,1.102,-.337),(.485,.016,.692),'7b8089','Silver')
        box((0,1.298,-.337),(.485,.016,.692),'414759','Blackened')
        for sign in (-1,1):
            for y in (1.135,1.264):
                rod((sign*.255,y,.013),(sign*.255,y,.019),.0054,'c8c9cc','Chrome',10)
        box((0,1.404,-.012),(.427,.128,.019),'101828','Blackened')
        quad((.103,1.403,.001),.152,.076,'ffffff','Code')
        quad((-.121,1.404,.001),.158,.038,'ffffff','Marker')
        for j in range(9):
            x=-.198+j*.05
            box((x,1.018,.001),(.043,.116,.022),'394251','Blackened')
            quad((x,1.032,.013),.034,.065,'dedde2','Gasket')
            box((x,.977,.016),(.026,.007,.009),'97a2ac','Silver')
            quad((x,.99,.014),.004,.004,'be9cee','Pulse')
    if closed:
        # Fine, low-contrast mesh insert split to keep the patch panel accessible.
        for lo,hi in ((.151,.795),(1.505,2.14)):
            quad((0,(lo+hi)*.5,.027),.477,hi-lo,'b1b5c0','Gasket',(0,0,6.5,9))
        for x in (-.247,.247):
            box((x,1.143,.024),(.016,2.04,.039),'1c2330','Blackened')
    box((-.281,1.134,.032),(.028,.162,.027),'1f2734','Polymer')
    box((-.281,1.146,.048),(.023,.135,.015),'b5bdc6','Silver')
    box((-.281,1.143,.056),(.014,.094,.008),'4d5361','Blackened')
    if number%3==0 or number<=3:
        patch(1.855 if target else 1.245,0,5 if target else 3)
    if number in (0,2,5,8,21,24,26):
        patch(.294 if not closed else .869,1,3)


def overhead():
    # Unobstructed center slot for the vertical camera descent.
    for s in (-1,1):
        for r in (.78,.845,1.63,2.145):
            box((s*r,3.076,4.9),(.028,.078,10.36),'9098a0','Silver')
        for i in range(5):
            z=.93+i*2.053
            for dx in (.965,1.455):
                rod((s*dx,3.015,z),(s*dx,3.54,z),.007,'b1bbcc','Chrome',6)
            box((s*1.301,3.041,z),(1.174,.053,.067),'adb7c2','Chrome')
            box((s*.891,3.028,z),(.152,.095,1.972),'465163','Blackened')
            box((s*.891,2.969,z),(.111,.024,1.902),'d5e8ff','Daylight')
            box((s*.891,3.025,z),(.113,.012,1.884),'7c8f9f','Silver')
        for i in range(23):
            box((s*1.90,3.056,i*.45),(.559,.032,.038),'788592','Silver')
        for i,c in enumerate(('233447','284d66','395c7b','222d3a','142231','446687','292d43')):
            x=s*(1.665+i*.068)
            y=3.115+(i%2)*.03
            curve([(x,2.08,-.62),(x,2.82,-.63),(x,3.04,-.50),(x,y,-.12),(x,y,1.42),
                    (x,y,8.93),(x,y,10.3)],.024,c,'Polymer',3,7)
        for i in range(5):
            z=1.1+1.775*i
            for j in range(3):
                off=.051*j
                curve([(s*(1.95+off),3.11,z-.5),(s*1.94,3.21,z),
                       (s*(1.56+off),3.24,z+.3),(s*(1.40+off),3.034,z+.33),
                       (s*(1.407+off),2.73,z+.318),(s*(1.407+off),2.259,z+.385)],
                      .018,('406a8c','1e2833','345783')[j],'Polymer',4,7)
            box((s*1.46,2.68,z+.324),(.17,.05,.085),'101d2b','Polymer')
            box((s*1.86,3.14,z-.6),(.46,.032,.032),'ac904e','Paint')
    for j in range(3):
        x=-.735+j*.735
        for k in range(5):
            d=.04*k
            curve([(x+d,2.25,-.54),(x+d,2.58,-.54),(x+d+.088,2.73,-.54),
                   (x+d+.282,2.78+d,-.54),(2.73,2.78+d,-.54)],
                  .014,'263947' if k%2 else '496d85','Polymer',3,7)
    for z in (-.78,-.245):
        box((0,2.698,z),(6.4,.109,.049),'697583','Silver')
    for i in range(15):
        box((-3.22+i*.46,2.676,-.512),(.039,.057,.502),'98a3ae','Chrome')
    for x in (-1.122,0,1.122):
        rod((x,2.67,-.252),(x,3.533,-.252),.011,'9aa8ad','Silver')
    box((0,3.123,-.1),(3.29,.068,.114),'353b4a','Blackened')
    box((0,3.082,-.1),(3.212,.019,.092),'dbe9ff','Daylight')
    rod((0,2.914,-.138),(0,3.13,-.138),.024,'c9cfd9','Paint')
    rod((0,2.896,-.138),(0,2.96,-.138),.092,'d2d7de','Paint',16)
    oval((0,2.9,-.138),(.074,.075,.074),'171f2b','Blackened',16,6)


def build():
    box((0,1.77,-1.727),(9.6,3.54,.09),'535f6f')
    box((0,3.546,-.767),(9.6,.05,2.74),'424a54')
    for s in (-1,1):
        box((4.76*s,1.77,4.18),(.08,3.54,12),'5b6272')
        box((s*1.048,.027,5.137),(.114,.054,9.533),'17222e','Blackened')
        box((s*.989,.038,5.137),(.012,.019,9.53),'afbac6','Silver')
    quad((0,0,4.214),10.2,12.6,'dae4f5','Panel',(0,0,17,21),(68,84),True)
    for i in range(16):
        for x in (-.683,0,.683):
            z=.321+i*.60
            if (i+1)%4 and x!=0:
                continue
            box((x,.002,z),(.439,.004,.513),'697584','Silver')
            quad((x,.005,z),.421,.498,'b5c2d4','Gasket',(0,0,7,8),(3,3),True)
    bay(0,True)
    for s in (-1,1):
        for i in range(1,4):
            with frame((s*i*.605,0,0)):
                bay(2*i-(s>0))
        for i in range(12):
            with frame((s*1.08,0,.378+i*.61),yaw=-s*pi/2):
                bay(7+12*(s>0)+i,closed=i%3!=1)
        for i in range(4):
            with frame((s*1.08,0,7.695+i*.61),yaw=-s*pi/2):
                box((0,1.14,-.42),(.60,2.25,.84),'1a2532','Blackened')
                quad((0,1.1,.004),.504,1.992,'c8d5e6','Gasket',(0,0,9,32))
                box((-.28,1.134,.024),(.028,.142,.03),'a0a6af','Silver')
                for j in range(8):
                    quad((.194,.451+j*.202,.008),.005,.005,'99bbf8','Arctic')
    overhead()

