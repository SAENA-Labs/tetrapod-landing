"""Posed office workers. Measurements and articulated segments are in metres."""
from contextlib import nullcontext

from geometry import *
from portrait import head, strand, bump


# Hair color, hairstyle, face color, clothing, trousers, height adjustment, glasses
wardrobe = [
    ('2a1d1c','bun','d59e7f','f2e5ce','3e3942',.000,False),
    ('1e1b1c','part','d99f7b','a8bccb','333949',.039,True),
    ('3b2620','long','e7b798','be9279','493e43',-.037,False),
    ('251e21','crop','cd926d','354054','34343c',.022,False),
    ('282024','long','e1b496','f2edeb','514c44',.049,False),
    ('221c19','part','c78e6c','77847f','282935',-.019,True),
    ('352019','bun','dfae92','283847','3d434d',-.033,True),
    ('56453b','crop','ab7256','f0ebda','3c424d',.048,True),
    ('24232a','part','c99879','393e48','222935',.018,False),
    ('412d25','long','edbc9e','d7ba9a','3d3c45',-.041,False),
    ('211c1d','crop','d39c76','ced6df','2f3944',.063,False),
    ('312122','bun','dcab8f','e0dfda','473c35',.006,False)
]


def sweep(sections,color,material='Textile',n=12,crease=0.,hinge=None):
    """Transport elliptical garment sections along a bent centreline.

    A small overlap under the elbow fold hides the moving sleeve seam. Creases
    run diagonally on the compressed cloth and fade near its stretched edges.
    """
    centers=[V(p) for p,_,_ in sections]
    rings=[]
    inks=[]
    for i,(p,width,depth) in enumerate(sections):
        direction=(centers[min(i+1,len(sections)-1)]-centers[max(i-1,0)]).normalized()
        axis=(X-direction*direction.x).normalized()
        across=axis.cross(direction)
        row=[]
        for j in range(n):
            t=m.tau*j/n
            phase=t+2.64*i
            folds=crease*(.4*cos(phase)+.36*cos(3*t+i*1.86)+.24*sin(5*t+i*.38))
            row.append(V(p)+(width*sin(t)*axis-depth*cos(t)*across)*(1+folds))
            inks.append(tint(color,1.+folds*.86))
        rings.append(row)
    if not hinge:
        bridge(rings,inks,material)
        return
    name,j,pivot_at=hinge
    overlap=[a.lerp(b,.24) for a,b in zip(rings[j],rings[j+1])]
    bridge(rings[:j+1]+[overlap],inks[:n*(j+2)],material)
    with pivot(name,pivot_at):
        under=[a.lerp(b,.16) for a,b in zip(rings[j],rings[j-1])]
        bridge([under]+rings[j:],inks[n*(j-1):],material)


def hand(sign,skin,near,pose):
    # Palm and knuckles lie in local XZ. Rotate the entire relaxed hand to
    # cover the keyboard, grip the handle, or tuck fingers under the tablet.
    grip=pose=='grip'
    typing=pose in ('work','mouse')
    palm=[((0,0,.012),.028,.018),((0,0,-.013),.031,.019),
          ((-sign*.003,.001,-.042),.038,.018),((0,.003,-.063),.039,.015),
          ((0,0,-.079),.034,.011)]
    sweep(palm,skin,'Skin',14 if near else 9)
    for i,length in enumerate((.073,.08,.074,.059)):
        x=sign*(i-1.5)*.0183
        p=V((x,.001,-.067+abs(x)*.23))
        if grip:
            a=p+V((.02*x,-.002,-length*.52))
            b=a+V((.02*x,-length*.30,-length*.20))
            tip=b+V((-.04*x,-length*.17,length*.27))
        else:
            bend=.006*(i%3) if typing else .020
            a=p+V((.09*x,.005-bend*.4,-length*.46))
            b=a+V((.05*x,-.006-bend*.31,-length*.31))
            tip=b+V((-.04*x,-.014-bend*.4,-length*.18))
        r=.0091-.00047*i
        sweep([(p,r,r*1.1),(a,r*.93,r),(b,r*.81,r*.86),(tip,r*.72,r*.68),
               (tip+(tip-b).normalized()*.003,r*.39,r*.39)],skin,'Skin',8 if near else 5)
        if near:
            with frame(tip.lerp(b,.32),pitch=-.77 if typing else -1.47):
                oval((0,.0052,0),(.0043,.0013,.0059),tint(skin,1.09),'Skin',8,4)
            if i==2 and typing:
                rod(p.lerp(a,.28),p.lerp(a,.38),.0094,'cbac76','Chrome',12)
    tip=(-sign*.028,-.031,-.096) if grip else (-sign*.055,-.014,-.095)
    sweep([((-sign*.018,0,-.016),.016,.016),((-sign*.028,-.004,-.043),.015,.015),
           ((-sign*.042,-.01,-.067),.011,.011),(tip,.008,.009)],skin,'Skin',9 if near else 6)
    oval(tip,(.008,.008,.009),skin,'Skin',7,4)


def satchel(wrist):
    handle=wrist+V((-.021,-.100,0))
    with pivot('VisitorCase',handle), frame(handle-Y*.213,yaw=pi/2):
        leather='684537'
        # The twin straps converge inside the closed hand.
        for side in (-1,1):
            z=side*.054
            path=[(-.095,.115,z),(-.079,.195,z*.44),(-.046,.213,z*.12),
                  (.046,.213,z*.12),(.079,.195,z*.44),(.095,.115,z)]
            curve(path,.007,leather,'Leather',4,8)
            for x in (-.095,.095):
                slab((x,.121,z),(.025,.043,.014),.004,'b28c5b','Chrome',.002)
                box((x,.092,z),(.018,.052,.014),leather,'Leather')
                rod((x,.083,z),(x,.083,z*1.16),.0037,'cba372','Chrome')
            curve([(-.18,.13,z),(-.192,.099,z),(-.192,-.109,z),
                   (-.174,-.135,z),(.174,-.135,z),(.192,-.109,z),
                   (.192,.099,z),(.18,.13,z)],.0026,'986c52','Leather',2,5)
        slab((0,0,0),(.394,.273,.113),.025,leather,'Leather',.012,4)
        slab((0,.139,0),(.343,.005,.009),.004,'a78558','Chrome')
        box((.148,.143,.007),(.037,.004,.015),'be965f','Chrome')


def arm(tag,s,skin,shirt,shoulder,near,pose,watch,number):
    left=s<0
    walk=pose=='walk'
    raised=pose=='tablet' or (pose=='talk' and left)
    use_mouse=not left and pose=='work' and number in (3,6,8,11,12)
    reflect=pose=='work' and number==2 and not left
    # Different reach, elbow support and forearm pronation for each desk.
    elbow=V((s*(.21+.016*cos(number+s)),.797+.01*sin(number),-.115))
    if raised:
        elbow=V((s*.214,.816,-.115))
        wrist=V((s*.144,.964,-.316))
    elif pose in ('talk','walk'):
        elbow=V((s*.254,.790,.009))
        wrist=V((s*(.294 if not left else .267),.526,-.055))
    elif reflect:
        elbow=V((.176,.795,-.241))
        wrist=V((.106,1.084,-.204))
    elif use_mouse:
        wrist=V((.18,.793,-.413))
        elbow.z-=.027
    elif near:
        wrist=V((-.152 if left else .034,.792,-.411 if left else -.396))
        if not left:
            elbow.x=.174
            elbow.z=-.149
    else:
        wrist=V((-.142 if left else .046,.791,-.343+.021*sin(number+s)))
    upper=elbow-shoulder
    fore=wrist-elbow
    u=upper.normalized()
    v=fore.normalized()
    # Round the bend continuously. The inside of the elbow is compressed and
    # the outside stretches across the joint. Neither has a spherical cap.
    def bend(f):
        return elbow-u*(.073*(1-f)**2)+v*(.073*f*f)
    sections=[
        (shoulder+Y*.061-X*(s*.031),.016,.033),
        (shoulder+Y*.047-X*(s*.011),.045,.059),
        (shoulder+Y*.029,.061,.071),
        (shoulder,.068,.078),
        (shoulder+upper*.21,.066,.072),
        (shoulder+upper*.45,.063,.065),
        (shoulder+upper*.56,.059,.061),
        (shoulder+upper*.62,.063,.066),
        (bend(0),.058,.057),(bend(.25),.059,.061),
        (bend(.5),.060,.057),(bend(.75),.055,.055),(bend(1),.056,.057),
        (elbow+fore*.39,.052,.054),(elbow+fore*.53,.049,.052),
        (elbow+fore*.64,.047,.05),(elbow+fore*.70,.051,.051),
        (elbow+fore*.76,.042,.044),(elbow+fore*.81,.038,.039)]
    if near:
        for index in (14,6,4):
            a,w,d=sections[index]
            b,_,_=sections[index+1]
            sections.insert(index+1,(a.lerp(b,.45),w*.965,d*1.03))
    name=tag+('_ForearmL' if left else '_ForearmR')
    split=None if walk else (name,12 if near else 10,elbow)
    sweep(sections,shirt,'Textile',24 if near else 12,.059 if walk else .098,split)

    with (nullcontext() if walk else pivot(name,elbow)):
        rod(wrist-v*.080,wrist,.033,skin,'Skin',14,.025)
        end=.023 if walk else .035
        rod(wrist-v*.073,wrist-v*end,.044,tint(shirt,.95),'Textile',18,.039)
        if near:
            rod(wrist-v*(end+.003),wrist-v*end,.04,tint(shirt,.84),'Textile',18)
            if walk:
                rod(wrist-v*.024,wrist-v*.012,.037,'e0ded8','Textile',18,.035)
                for i in range(3):
                    p=wrist-v*(.038+i*.014)+X*s*.040
                    oval(p,(.002,.005,.005),'352d2a','Leather',8,4)
        if left and watch and not walk:
            rod(wrist-v*.032,wrist-v*.012,.033,'47382f','Leather',14)
            rod(wrist-v*.022+Y*.024,wrist-v*.022+Y*.033,.018,'d8c3a4','Chrome',16)
            rod(wrist-v*.022+Y*.033,wrist-v*.022+Y*.034,.015,'233038','Polymer',14)
        relaxed=walk or (pose=='talk' and not left)
        if relaxed:
            basis=rotation(pitch=-1.505,roll=-s*1.51)
        elif raised or reflect:
            basis=rotation(yaw=s*.32,pitch=1.03 if reflect else .58,roll=-s*1.08)
        else:
            basis=rotation(yaw=.085*s if not use_mouse else -.092,pitch=.018 if use_mouse else -.035)
        with frame(wrist,basis=basis):
            hand(s,skin,near,'grip' if walk and not left else ('mouse' if use_mouse else pose))
    if walk and not left:
        satchel(wrist)


def oxford(near):
    # Last, heel block, welt, vamp, facing and laces. The underside sits on Y=0.
    dark='241e1b'
    sole='19191c'
    slab((0,.013,.019),(.090,.026,.094),.023,sole,'Leather',.003,2)
    rings=[(.009,.051,.137,0,-.070),(.018,.054,.142,0,-.071),
           (.024,.051,.140,0,-.071),(.043,.052,.134,0,-.069),
           (.057,.049,.124,0,-.064),(.064,.046,.093,0,-.039),
           (.077,.045,.071,0,-.019),(.098,.044,.056,0,-.005)]
    def last(p,t,j):
        x,y,z=p
        x*=1.+.064*cos(t)-.10*sin(t*2)**2
        y+=.012*max(0.,cos(t))**7-.006*max(0.,-cos(t))
        return (x,y,z)
    loft(rings,[sole,'372720',dark,'372620','3c2b23',dark,dark,'312722'],
         'Leather',20 if near else 11,shape=last)
    if near:
        for i in range(4):
            y=.069+.004*i
            z=-.117+.012*i
            curve([(-.02,y,z),(.002,y+.003,z-.002),(.02,y,z+.004)],.0016,'1d1916','Leather',2,5)
        curve([(-.045,.043,-.145),(0,.066,-.153),(.045,.043,-.145)],.0013,'241b18','Leather',4,5)


def leg(pants,stand,near,s,hip,walk,number):
    if walk:
        knee=V((s*.089,.519,0))
        ankle=V((s*.091,.103,0))
    elif stand:
        knee=V((s*.105,.511,-.036+s*.045))
        ankle=V((s*.129,.105,.014+s*.084))
    else:
        knee=V((s*(.103+.024*sin(number)),.508,-.375))
        ankle=V((s*.125,.104,-.375+.075*s+.082*cos(number)))
    upper=knee-hip
    shin=ankle-knee
    u,v=upper.normalized(),shin.normalized()
    sweep([(hip-u*.039,.089,.083),(hip,.097,.093),
           (hip+upper*.17,.093,.098),(hip+upper*.42,.085,.089),
           (hip+upper*.61,.077,.080),(hip+upper*.70,.067,.073),
           (knee-u*.084,.066,.067),(knee-u*.035+v*.005,.063,.066),
           (knee-u*.011+v*.011,.065,.066),(knee-u*.004+v*.039,.062,.068),
           (knee+v*.078,.064,.066),(knee+shin*.31,.063,.066),
           (knee+shin*.47,.059,.064),(knee+shin*.73,.052,.055),
           (knee+shin*.83,.053,.055),(knee+shin*.89,.048,.050),
           (knee+shin*.94,.056,.057),(ankle,.051,.055),
           (ankle+v*.016,.051,.054)],pants,n=18 if near else 10,crease=.048)
    with frame((ankle.x,0,ankle.z),yaw=-s*(.082 if walk else .157)):
        rod((0,.047,0),(0,.142,0),.036,'342d31','Textile')
        oxford(near)


def torso(shirt,skin,t,lean,wide,near,jacket,number):
    # A curved back yoke pulls into the waist. Bias folds collect just above
    # the hem and beneath the shoulder blades. The panels share that profile.
    body=[(.563,.182,.128,.009),(.576,.185,.131,.008),
          (.603,.184,.135,.008),(.629,.177,.124,.010),
          (.651,.179,.130,.006),(.679,.168,.124,.004),
          (.704,.166,.120,.003),(.723,.157,.112,0),
          (.749,.158,.117,0),(.796,.157,.114,-.005),
          (.832,.165,.121,-.008),(.882,.173,.134,-.009),
          (.933,.179,.137,-.010),(.969,.185,.128,-.009),
          (.995,.190,.120,-.007),(1.019,.194,.115,-.007),
          (1.040,.195,.108,-.006),(1.056,.189,.100,-.004),
          (1.070,.168,.09,-.004),(1.084,.131,.077,-.004),
          (1.096,.087,.066,-.006),(1.103,.061,.061,-.008)]

    def cloth(y,a,b,z,tangent):
        c,s=cos(tangent),sin(tangent)
        f=max(0.,min(1.,(y-.62)/.44))
        gathered=bump(y-.738,.154)
        drape=(.006*cos(9*tangent+3*y+number)+.0032*sin(16*tangent-5*y))
        diagonal=.0047*sin(70*y+3*s+number)*gathered
        pleat=(.0032*cos(31*tangent+4*y)+.0017*sin(48*tangent-6*y))*bump(y-.929,.089)*max(0.,-c)
        fold=(drape*(1.-f*.55)+diagonal+pleat)*(.42 if jacket else 1.)
        side=.013*sin(number*3.71)*(1.-f)*f*4.
        x=(a+wide*(.42+.58*f)+fold)*s+side
        z=z-lean*f-(b+fold)*c
        return (x,y+t*f+.005*sin(tangent*3+number)*gathered,z)

    n=66 if near else 22
    panels=[]
    palette=[]
    for row in body:
        points=[]
        for j in range(n):
            angle=m.tau*j/n
            points.append(cloth(*row,angle))
            shade=.964+.024*cos(9*angle+3*row[0]+number)+.017*sin(16*angle-5*row[0])
            palette.append(tint(shirt,shade))
        panels.append(points)
    bridge(panels,palette,'Shirting' if near else 'Textile')
    if near or jacket:
        # Raised stitching across the back and down the central placket.
        seam=[]
        for i in range(23):
            a=pi+(i/22-.5)*2.57
            seam.append(V(cloth(*body[15],a))+V((.0018*sin(a),-.004,-.0018*cos(a))))
        curve(seam,.00185,tint(shirt,.86),'Textile',1,5)
        placket=[V(cloth(*row,0))-Z*.0014 for row in body[2:18]]
        curve(placket,.0033,tint(shirt,.92),'Textile',1,6)
        for p in placket[2::4]:
            oval(p-Z*.003,(.0048,.0048,.0016),tint(shirt,1.12),'Polymer',8,4)

    # Trapezius, neck and rolled edge of the collar stand.
    collar='ebe8e2' if jacket else shirt
    neck_z=-lean-.012
    neck_width=.054 if wide else .047
    loft([(1.046+t,.071,.062,0,-lean),(1.093+t,neck_width+.004,.056,0,neck_z),
          (1.125+t,neck_width,.052,0,neck_z-.004),(1.162+t,neck_width,.052,0,neck_z-.013),
          (1.195+t,neck_width+.007,.058,0,neck_z-.018),
          (1.217+t,.065,.064,0,neck_z-.023)],skin,'Skin',24 if near else 14)
    with frame((0,1.089+t,neck_z),pitch=-.121):
        loft([(-.019,.088,.079,0,0),(-.012,.089,.08,0,0),(.025,.068,.063,0,0),
              (.029,.066,.061,0,0),(.028,.059,.058,0,0),(.005,.058,.058,0,0)],
             [tint(collar,.8),collar,collar,tint(collar,1.04),tint(collar,.94),tint(collar,.74)],
             'Textile',32 if near else 16)
    for s in (-1,1):
        mesh([(0,1.111+t,neck_z-.067),(.063*s,1.103+t,neck_z-.039),
              (.077*s,1.017+t,neck_z-.101),(.015*s,1.055+t,neck_z-.114)],
             [(0,1,2,3)],tint(collar,.94),'Paper')
        if jacket:
            mesh([(.053*s,1.103+t,neck_z-.051),(.109*s,1.057+t,neck_z-.064),
                  (.069*s,1.041+t,neck_z-.089),(.116*s,1.034+t,neck_z-.082),
                  (.019*s,.827+t*.46,neck_z-.098),(.003*s,.912+t*.65,neck_z-.124)],
                 [(0,1,2),(0,2,5),(2,3,4,5)],tint(shirt,1.16),'Paper')


def staff(number,pose='work',look=0.):
    """A seated typist's origin is on the floor at the chair spindle."""
    tag=f'Staff{number:02d}'
    hair,style,skin,shirt,pants,height,glasses=wardrobe[number-1]
    walk=pose=='walk'
    stand=pose!='work'
    jacket=walk or number in (4,7,9)
    near=number==1 or walk
    if walk:
        shirt,pants='323945','2c323d'
    wide=.012 if style in ('part','crop') else 0.
    offset=.414 if stand else 0.
    for s in (-1,1):
        hip=V((s*.091,.545+offset,0))
        with (pivot('VisitorLeg'+('L' if s<0 else 'R'),hip) if walk else nullcontext()):
            leg(pants,stand,near,s,hip,walk,number)
    t=height-.038 if stand else height
    lean={'walk':.018,'talk':.152,'tablet':.065}.get(pose,.048+.028*sin(number*2.65))
    with frame((0,offset,0)):
        oval((0,.552,0),(.184+wide,.101,.135),pants,'Textile',18 if near else 12,7)
        torso(shirt,skin,t,lean,wide,near,jacket,number)
        for s in (-1,1):
            shoulder=V((s*(.176+wide),1.010+t,-lean-.007))
            joint=(pivot('VisitorArm'+('L' if s<0 else 'R'),shoulder) if walk else nullcontext())
            with joint:
                arm(tag,s,skin,shirt,shoulder,near,pose,number%3==1,number)
        neck=(0,1.166+t,-lean-.028)
        pitch={'walk':.026,'talk':-.362,'tablet':-.415}.get(pose,-.036-.076*(1.+cos(number*4)))
        with pivot('VisitorHead' if walk else tag+'_Head',neck):
            with frame(neck,yaw=look,pitch=pitch,roll=.042*sin(number*4.81)):
                with frame((0,.081,-.013)):
                    head(hair,style,skin,glasses,near)
        if pose=='tablet':
            with frame((0,1.035,-.411),pitch=-.72):
                box((0,0,0),(.286,.187,.011),'222632','Blackened')
                quad((0,0,.006),.268,.162,'ffffff','LCD',(.5,0,1,.5))
