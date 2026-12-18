"""Posed office workers. Measurements and articulated segments are in metres."""
from contextlib import nullcontext

from geometry import *


# Hair color, hairstyle, face color, clothing, trousers, height adjustment, glasses
wardrobe = [
    ('2a1d1c','bun','d59e7f','f4ecdd','474451',.000,False),
    ('1e1b1c','part','d99f7b','adbccc','333949',.039,True),
    ('3b2620','long','e7b798','be9279','493e43',-.037,False),
    ('251e21','crop','cd926d','354054','34343c',.022,False),
    ('282024','long','e1b496','f2edeb','514c44',.049,False),
    ('221c19','part','c78e6c','d8dfe1','282935',-.019,True),
    ('352019','bun','dfae92','283847','3d434d',-.033,True),
    ('56453b','crop','ab7256','f0ebda','3c424d',.048,True),
    ('24232a','part','c99879','535a67','222935',.018,False),
    ('412d25','long','edbc9e','d7ba9a','3d3c45',-.041,False),
    ('211c1d','crop','d39c76','ced6df','2f3944',.063,False),
    ('312122','bun','dcab8f','e0dfda','473c35',.006,False)
]


def segment(a,b,rings,col,finish='Textile',sides=10,fold=0.):
    """A tapered anatomical axis. Each ring = axis fraction, width, depth."""
    a,b=V(a),V(b)
    axis=b-a
    with frame(a,basis=basis_for(axis)):
        def ripples(p,t,i):
            x,y,z=p
            f=fold*sin(t*6.0+i*.81)*sin(pi*i/(len(rings)-1))
            return x*(1.+f),y+f*.035,z*(1.+f)
        loft([(axis.length*t,u,v,0,0) for t,u,v in rings],col,finish,sides,
             shape=ripples if fold else None)


def scalp(hair,style,near):
    # Sweep from a shaped hairline, around both temples and ears, to the crown.
    n=42 if near else 22
    rows=10 if near else 7
    volume={'bun':1.,'part':1.10,'crop':.94,'long':1.06}[style]
    verts=[]
    colors=[]
    for j in range(rows+1):
        f=j/rows
        ring=[]
        for i in range(n):
            t=m.tau*i/n
            c,s=cos(t),sin(t)
            forehead=max(0.,c)**1.35
            edge=-.073+.135*forehead+.059*abs(s)**5
            if style=='part':
                edge+=.015*sin(3*t)*forehead-.038*max(0.,c)**7
            if style=='bun':
                edge+=.009*forehead-.016*abs(s)**10
            # Slightly higher contour at the side of the forehead.
            edge+=.028*m.exp(-((abs(s)-.75)/.19)**2)*max(0.,c)
            el=m.asin(edge/.137)
            a=el*(1.-f)+(pi/2-.006)*f
            sweep=.0037*sin(t*7+f*.7)*(1.-f)
            volume_top=.137*volume
            xr=.091*volume if style!='crop' else .089
            ring.append(((xr+sweep)*s*cos(a)+.007*f*f,
                         sin(a)*volume_top+.006,
                         .010-(.111+sweep)*c*cos(a)+.007*(1.-c)))
            colors.append(tint(hair,.91+.115*sin(t*9+f)+.145*sin(f*3.1)))
        verts.append(ring)
    bridge(verts,colors,'Skin',capped=False)
    if style=='bun':
        # Offset hair coil from the nape. Raised curved bands follow its twist.
        oval((0,-.036,.126),(.073,.059,.063),hair,'Skin',18 if near else 12,9)
        for k in range(12 if near else 5):
            a=m.tau*k/(12 if near else 5)
            stroke=[]
            for j in range(7):
                b=.27+j*.312
                angle=a+.62*b
                stroke.append((.071*cos(angle)*sin(b),-.036+.058*sin(angle)*sin(b),
                               .126+.062*cos(b)))
            curve(stroke,.0048,tint(hair,.87+.14*(k%3)),'Skin',2,5)
        rod((0,-.039,.099),(0,-.038,.112),.052,'55423b','Skin',14)
    if style=='long':
        # Independent, layered swept locks fall behind each shoulder.
        for j in range(10):
            t=(j/9-.5)*3.52
            s,c=sin(t),cos(t)
            bottom=-.211-.079*c-.031*cos(j*2)
            loft([(bottom,.009,.010,.112*s,.071*c),
                  (bottom+.062,.023,.023,.108*s,.082*c),
                  (-.078,.028,.032,.084*s,.083*c+.013),
                  (.012,.019,.024,.076*s,.078*c+.016),
                  (.063,.013,.014,.055*s,.058*c+.022)],
                 tint(hair,.91+.069*(j%4)),'Skin',7)
    if style in ('crop','part'):
        for k in range(7):
            f=k/6
            curve([(-.060+.107*f,.048-.02*f,-.076+.039*abs(f-.5)),
                   (-.041+.094*f,.09-.028*f,-.056),
                   (-.02+.089*f,.116-.03*f,-.023),
                   (.014+.061*f,.119-.04*f,.021)],
                  .014,tint(hair,.92+k%3*.067),'Skin',2,6)
    if near:
        # Highlights track the brushed direction rather than a uniform sphere.
        for i in range(0,n):
            points=[]
            for j in range(1,rows):
                p=V(verts[j][i])
                p.z-=.012
                p*=1.005
                p.z+=.012
                points.append(p)
            curve(points,.00095,tint(hair,1.14+.145*sin(i*7)),'Skin',2,4,False)


def head(hair,style,skin,glasses,near):
    n=32 if near else 20
    def features(p,t,level):
        x,y,z=p
        if cos(t)<.05:
            return p
        cheek=m.exp(-((abs(x)-.044)/.022)**2 - ((y+.022)/.017)**2)
        orbital=m.exp(-((abs(x)-.032)/.018)**2-(y/.012)**2)
        return (x,y,z-.005*cheek+.004*orbital)
    loft([(-.109,.018,.024,0,-.047),(-.101,.037,.045,0,-.033),
          (-.084,.052,.058,0,-.018),(-.069,.064,.070,0,-.006),
          (-.048,.072,.080,0,0),(-.024,.078,.087,0,.002),
          (-.003,.079,.091,0,.003),(.013,.081,.094,0,.003),
          (.040,.081,.094,0,.005),(.066,.078,.090,0,.006),
          (.093,.064,.074,0,.009),(.111,.042,.048,0,.010),
          (.121,.019,.022,0,.014)],skin,'Skin',n,shape=features)
    # Nose, philtrum, lip line, paired nostrils.
    loft([(-.044,.006,.006,0,-.087),(-.039,.015,.008,0,-.093),
          (-.031,.012,.012,0,-.095),(-.012,.008,.006,0,-.090),
          (.012,.009,.005,0,-.088)],skin,'Skin',10)
    for s in (-1,1):
        oval((.007*s,-.039,-.1),(.003,.0018,.002),tint(skin,.48),'Skin',6,3)
    lips=tint(skin,.79)
    curve([(-.020,-.060,-.074),(-.008,-.059,-.080),(0,-.060,-.081),
           (.008,-.059,-.080),(.020,-.060,-.074)],.002,'96564d','Skin',2,5)
    oval((0,-.064,-.078),(.014,.0026,.0031),lips,'Skin',8,4)
    for s in (-1,1):
        ear=(s*.078,-.019,.003)
        oval(ear,(.012,.028,.017),tint(skin,.94),'Skin',9,5)
        oval((s*.087,-.019,.002),(.004,.018,.011),tint(skin,.78),'Skin',7,4)
        curve([(s*.085,-.036,.005),(s*.089,-.02,.015),(s*.087,.001,.01),
               (s*.085,.003,-.005),(s*.087,-.01,-.01)],.003,skin,'Skin',2,5)
        if style in ('bun','long'):
            oval((s*.087,-.037,-.003),(.003,.004,.003),'eece92','Skin',7,4)
        # Eyes follow the curvature of the cheeks.
        with frame((s*.031,-.001,-.079),yaw=-s*.303):
            oval((0,0,0),(.015,.0047,.0042),'dad0bc','Skin',10,5)
            oval((0,-.0005,-.0037),(.0042,.0042,.0014),'352320','Skin',8,4)
            oval((0,-.0005,-.0047),(.0025,.0027,.0008),'121216','Skin',7,4)
            oval((-.001,.001,-.0052),(.001,.001,.0005),'f8e9ce','Skin',5,3)
            curve([(-.015,0,0),(-.007,.004,-.003),(.007,.004,-.003),
                   (.016,.001,0)],.0011,hair,'Skin',2,5)
            curve([(-s*.018,.013,-.005),(-s*.005,.017,-.007),
                   (s*.011,.018,-.005),(s*.021,.013,0)],
                  .0025,tint(hair,1.26),'Skin',2,5)
        if glasses:
            shape=[(s*.033+.027*u,-.003+.019*v,-.100+.002*u*s) for u,v in circles(14)]
            curve(shape+[shape[0]],.00175,'363638','Skin',1,5)
            curve([(s*.059,.004,-.095),(s*.072,.004,-.068),(s*.085,.002,.007)],
                  .00165,'433d38','Skin',3,5)
    if glasses:
        curve([(-.007,.002,-.1),(0,.0035,-.101),(.007,.002,-.1)],.0017,'393738','Skin',3,5)
    scalp(hair,style,near)


def hand(wrist,sign,skin,typing,near):
    with frame(wrist,yaw=sign*.18 if typing else -sign*.12,pitch=-.10):
        oval((0,.003,-.036),(.04,.019,.052),skin,'Skin',12,6)
        for i,length in enumerate((.065,.075,.069,.052)):
            x=sign*(i-1.5)*.0187
            base=V((x,.006,-.063+abs(x)*.24))
            middle=base+V((.12*x,.003,-length*.52))
            tip=middle+V((.09*x,-.018-rng.uniform(0,.006),-length*.40))
            curve([base,middle,tip],.0081-i*.00049,skin,'Skin',3 if near else 2,6)
            if near:
                oval(tip,(.007,.007,.006),skin,'Skin',6,4)
                oval(tip+V((0,.005,-.002)),(.0051,.0017,.005),'ecc2aa','Skin',6,3)
        curve([(-sign*.025,0,-.03),(-sign*.045,-.006,-.057),
               (-sign*.055,-.011,-.081)],.010,skin,'Skin',3,6)
        oval((-sign*.055,-.011,-.081),(.009,.009,.010),skin,'Skin',6,4)


def arm(tag,sign,skin,shirt,height,near,pose,watch):
    raised = pose=='tablet' or (pose=='talk' and sign<0)
    shoulder=V((sign*.176,1.033+height,-.045))
    elbow=V((sign*.214,(.821 if pose=='work' else .812)+height*.30,-.083))
    if raised:
        wrist=V((sign*.127,.994+height,-.309))
    elif pose in ('talk','walk'):
        wrist=V((sign*.232,.555+height,-.096))
    else:
        wrist=V((sign*(.122 if sign<0 else .165),.793 if sign<0 else .803,-.366))
    segment(shoulder+Y*.058,elbow,
            [(0,.021,.024),(.10,.058,.053),(.24,.066,.069),(.62,.059,.061),
             (.79,.054,.055),(.86,.061,.060),(.92,.052,.053),(1,.049,.052)],
            shirt,sides=16 if near else 10,fold=.056)
    oval(elbow,(.054,.052,.052),shirt,'Textile',10,5)
    forearm = (nullcontext() if pose=='walk' else
               pivot(tag+('_ForearmL' if sign<0 else '_ForearmR'),elbow))
    with forearm:
        segment(elbow,wrist,[(0,.051,.050),(.11,.056,.058),(.34,.052,.054),
                            (.61,.046,.047),(.71,.050,.048),(.77,.040,.045),
                            (.81,.043,.044),(.84,.032,.036)],
                shirt,sides=14 if near else 9,fold=.073)
        axis=(wrist-elbow).normalized()
        rod(wrist-axis*.072,wrist,.033,skin,n=12,end=.025)
        rod(wrist-axis*.076,wrist-axis*.039,.045,tint(shirt,.94),n=12,end=.041)
        if sign<0 and watch:
            rod(wrist-axis*.034,wrist-axis*.012,.033,'47382f',n=12)
            rod(wrist-axis*.023+Y*.024,wrist-axis*.023+Y*.033,.018,'d8c3a4',n=12)
            rod(wrist-axis*.023+Y*.033,wrist-axis*.023+Y*.034,.015,'233038',n=12)
        with frame(wrist,pitch=.52 if raised else (-1.36 if pose in ('talk','walk') else 0.)):
            hand((0,0,0),sign,skin,pose=='work',near)
        if pose=='walk' and sign==1:
            satchel(wrist)


def satchel(wrist):
    with frame(wrist+V((.041,-.309,-.015))):
        leather='80543e'
        with frame((0,0,0),yaw=pi/2):
            for z in (-.044,.044):
                curve([(-.09,.119,z),(-.071,.206,z*.7),(-.043,.218,z*.54),
                       (.043,.218,z*.54),(.071,.206,z*.7),(.09,.119,z)],
                      .008,leather,'Polymer',3,6)
                for x in (-.09,.09):
                    box((x,.127,z),(.02,.043,.017),'c29765','Chrome')
            slab((0,0,0),(.384,.279,.116),.025,leather,'Polymer',.012)
            slab((0,.006,0),(.388,.019,.12),.024,'5a3c31','Polymer')
            box((0,.139,0),(.339,.006,.009),'ce9966','Chrome')


def lower_body(pants,stand,offset,near,walk):
    for s in (-1,1):
        hip=V((s*.091,.545+offset,0))
        hinge=pivot('VisitorLeg'+('L' if s<0 else 'R'),hip) if walk else nullcontext()
        with hinge:
            leg(pants,stand,near,s,hip,walk)


def leg(pants,stand,near,s,hip,walk):
    knee=V((s*(.094 if walk else .122),.51,-.058 if stand else -.363))
    ankle=V((s*(.091 if walk else .147),.104,
             0. if walk else ((.003+s*.071) if stand else (-.396+.069*s))))
    segment(hip,knee,[(0,.102,.084),(.38,.092,.083),(.76,.067,.067),
                     (.90,.063,.063),(1,.062,.067)],pants,sides=10,fold=.058)
    oval(knee,(.062,.061,.066),pants,'Textile',10,5)
    segment(knee,ankle,[(0,.062,.059),(.16,.061,.061),(.42,.061,.065),(.69,.051,.052),
                        (.89,.046,.049),(.96,.052,.051),(1,.047,.048)],pants,
            sides=10,fold=.065)
    shoe='312c29' if near else '272627'
    with frame((ankle.x,0,ankle.z),yaw=-s*.091):
        rod((0,.045,0),(0,.121,0),.036,'342d31','Textile')
        oval((0,.043,-.073),(.051,.036,.132),shoe,'Polymer',10,5)
        oval((0,.064,-.026),(.048,.045,.073),shoe,'Polymer',9,5)
        slab((0,.015,-.073),(.099,.022,.253),.044,'191822','Polymer',n=2)


def staff(number, pose='work', look=0.):
    """A seated typist's origin is on the floor at the chair spindle."""
    tag=f'Staff{number:02d}'
    hair,style,skin,shirt,pants,height,glasses=wardrobe[number-1]
    near=number==1
    stand=pose!='work'
    offset=.414 if stand else 0.
    lower_body(pants,stand,offset,near,pose=='walk')
    with frame((0,offset,0)):
        t=height
        oval((0,.553,0),(.189,.107,.131),pants,'Textile',13,6)
        def dress(p,a,i):
            x,y,z=p
            folds=.004*cos(10*a+y*4)+.002*sin(19*a+y*3)
            return (x+folds*sin(a),y+.003*cos(5*a),z+folds*cos(a))
        loft([(.565,.184,.129,0,.006),(.595,.188,.137,0,.004),
              (.628,.173,.127,0,.008),(.654,.174,.125,0,.004),
              (.729,.149,.112,0,-.008),(.788+t*.21,.156,.117,0,-.012),
              (.878+t*.55,.176,.122,0,-.030),(.956+t*.76,.187,.130,0,-.042),
              (1.006+t,.200,.116,0,-.044),(1.055+t,.205,.096,0,-.044),
              (1.071+t,.184,.084,0,-.044),(1.091+t,.111,.072,0,-.052),
              (1.103+t,.063,.062,0,-.063)],shirt,'Textile',26 if near else 16,shape=dress)
        # Collar stand, placket and shoulder seams.
        rod((0,1.055+t,-.054),(0,1.224+t,-.081),.059,skin,'Skin',12,.048)
        loft([(1.071+t,.086,.080,0,-.050),(1.080+t,.084,.078,0,-.051),
              (1.119+t,.064,.066,0,-.058)],tint(shirt,1.025),'Textile',16)
        for s in (-1,1):
            mesh([(0,1.111+t,-.121),(.066*s,1.103+t,-.083),
                  (.084*s,1.009+t,-.142),(.015*s,1.061+t,-.148)],
                 [(0,1,2,3)],tint(shirt,.90),'Paper')
            curve([(0,1.018+t,.071),(.107*s,1.022+t,.055),(.182*s,1.034+t,.005)],
                  .0018,tint(shirt,.83),'Textile',3,4)
            joint=(pivot('VisitorArm'+('L' if s<0 else 'R'),(s*.176,1.033+t,-.045))
                   if pose=='walk' else nullcontext())
            with joint:
                arm(tag,s,skin,shirt,t,near,pose,number%3==1)
        for i in range(5):
            oval((0,.757+i*.068+t*.5,-(.126+i*.012)),(.005,.005,.002),
                 tint(shirt,1.2),'Polymer',6,3)
        neck=(0,1.184+t,-.079)
        with pivot('VisitorHead' if pose=='walk' else tag+'_Head',neck):
            with frame(neck,yaw=look,pitch=-.018 if near else rng.uniform(-.18,.003),
                       roll=.018*(-1)**number):
                with frame((0,.092,-.012)):
                    head(hair,style,skin,glasses,near)
        if pose=='tablet':
            with frame((0,1.035+t,-.393),pitch=-.72):
                box((0,0,0),(.272,.187,.011),'222632','Blackened')
                quad((0,0,.006),.257,.162,'ffffff','LCD',(.5,0,1,.5))

