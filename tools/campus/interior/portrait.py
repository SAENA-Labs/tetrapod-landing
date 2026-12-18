"""Head in eye-line coordinates. Dimensions are in metres, front is -Z."""
from geometry import *


def bump(x, width):
    return m.exp(-(x / width)**2)


def strand(points, width, color, n=4, material='Hair'):
    """A tapered lock or crease with a parallel-transport frame."""
    points=list(map(V,points))
    rows=[]
    axis=None
    for i,p in enumerate(points):
        y=(points[min(i+1,len(points)-1)]-points[max(i-1,0)]).normalized()
        x=basis_for(y)@X if axis is None else (axis-y*axis.dot(y)).normalized()
        axis=x
        r=width*(.08+.92*max(0.,sin(pi*i/(len(points)-1)))**.57)
        rows.append([p+r*(a*x+b*x.cross(y)) for a,b in circles(n)])
    bridge(rows,color,material,capped=False,occludes=False)


def scalp(hair,style,near):
    # A scalloped, asymmetric hairline follows the forehead, sideburns and nape.
    # The low bun gathers at the back, with a different flow from a side part.
    n,rows=(78,17) if near else (26,8)
    loose=style=='long'
    part=style=='part'
    swept=style=='bun'
    full=1. if swept else (1.064 if part or loose else .97)

    def root(t,u):
        c,s=cos(t),sin(t)
        front=max(0.,c)
        edge=-.077+.139*front**1.2+.065*abs(s)**6
        edge+=front*(.0035*sin(7*t)-.002*cos(3*t))-.021*bump(abs(s)-.964,.046)*front
        if part or loose:
            edge-=(.044 if part else .014)*bump(s-.17,.46)*front
        if swept:
            edge+=.006*front-.007*abs(s)**8
        el=m.asin(edge/.134)
        a=el+(pi/2-.002-el)*u
        length=cos(a)
        h=sin(a)
        # Bias towards the occipital ridge instead of a spherical cap.
        width=.088*full+.005*(1.-h*h)+.003*max(0.,-c)
        depth=.105*full+.010*(1.-h*h)
        wave=(.00155*cos(t*12+u*4)+.0009*sin(t*23-u))*length
        lift=(.007*bump(s+.36,.53)*front if part else .0015)*length
        return V(((width+wave)*s*length-.012*u*u,
                  h*.131*full+.003+lift,
                  .013-(depth+wave)*c*length+.011*(1.-c)*length+.004*u*u))

    sheet=[]
    colors=[]
    for j in range(rows+1):
        u=j/rows
        row=[]
        for i in range(n):
            t=m.tau*i/n
            row.append(root(t,u))
            value=.94+.125*cos(t*18+3*u)+.068*sin(t*29-u)+.095*sin(pi*u)
            colors.append(tint(hair,value))
        sheet.append(row)
    bridge(sheet,colors,'Hair',capped=False)
    # The turned-under rim prevents seeing through the edge behind the ear.
    bridge([[p.lerp(V((0,.026,.021)),.22) for p in sheet[0]],sheet[0]],
           tint(hair,.82),'Hair',capped=False)
    if near:
        for i in range(106):
            a=m.tau*i/106+.013*sin(i*17)
            lock=[]
            for j in range(14):
                u=.012+.98*j/14
                angle=a+.16*u*u-.125*sin(a)*sin(pi*u)
                q=root(angle,u)
                q+=(q-V((0,.008,.018))).normalized()*(.0006+.00066*cos(i*17))
                lock.append(q)
            strand(lock,.00061+.00036*cos(i*13),tint(hair,1.12+.31*sin(i*3.6)),3)
    if swept:
        # Nested chignon with the last lock tucked under the elastic.
        with frame((.004,-.045,.133),yaw=.134,roll=-.294):
            oval((0,0,0),(.061,.051,.048),hair,'Hair',22 if near else 11,8 if near else 5)
            for i in range(46 if near else 9):
                a=m.tau*i/(46 if near else 9)
                ring=[]
                for j in range(14 if near else 7):
                    u=j/(13 if near else 6)
                    b=.12+2.85*u
                    t=a+1.04*b+.26*sin(a)
                    ring.append((.061*cos(t)*sin(b),.051*sin(t)*sin(b),.048*cos(b)))
                strand(ring,.0017+.0031*(i%3==0),tint(hair,1.13+.20*cos(i*13)),5)
        if near:
            for s in (-1,1):
                # Follow the temple and tuck fine wisps behind the ear.
                for i in range(5):
                    w=.002*i
                    strand([(s*.069,.062,-.060),(s*.084,.036,-.049),
                            (s*(.087+w),-.008,-.036+w),(s*(.08+w),-.037,-.023),
                            (s*(.071+w),-.056-w,-.028),(s*.065,-.079-w,-.024+w)],
                           .00064,tint(hair,1.1+.075*i))
                for i in range(6):
                    w=.004*i
                    strand([(s*.076,.056,.087),(s*.076,.023,.106),
                            (s*(.070+w*.6),-.017,.103),(s*(.060+w),-.062,.085),
                            (s*(.039+w),-.100,.067),(s*.037,-.117-w,.059)],
                           .00058,tint(hair,1.12+.04*i))
    elif loose:
        for i in range(13):
            t=(i/12-.5)*3.48
            s,c=sin(t),cos(t)
            bottom=-.167-.115*c-.036*cos(i*2)
            loft([(bottom,.003,.004,.105*s+.016*sin(i),.089*c-.021),
                  (bottom+.025,.013,.011,.111*s,.098*c-.018),
                  (bottom+.069,.021,.018,.112*s,.095*c+.009),
                  (-.107,.026,.029,.089*s,.098*c+.014),
                  (-.043,.026,.027,.079*s,.084*c+.026),
                  (.018,.023,.024,.075*s,.078*c+.021),
                  (.063,.013,.014,.065*s,.058*c+.022)],
                 tint(hair,.9+.069*(i%4)),'Hair',8)
    elif part:
        for i in range(21 if near else 8):
            a=1.42*i/(20 if near else 7)-.58
            strand([root(a-.28+.28*u+.25*sin(pi*u),.82*u) for u in
                    (0,.05,.17,.30,.43,.55,.71,.9,1.)],
                   .003 if near else .005,tint(hair,1.16+.23*sin(i*5.1)),5)


def head(hair,style,skin,glasses,near):
    # Each horizontal section defines cheek width and separate facial and
    # occipital depths. Blend the nose, brow, zygoma and chin into one mesh.
    broad=style in ('part','crop')
    jaw=.005 if broad else 0.
    profile=[(-.112,.014,.063,.037),(-.108,.028,.074,.003),
             (-.098,.041+jaw,.080,-.024),(-.082,.054+jaw,.080,-.047),
             (-.071,.059+jaw,.079,-.061),(-.065,.061+jaw,.081,-.066),
             (-.060,.063+jaw,.083,-.07),(-.054,.066+jaw,.082,-.077),
             (-.047,.069+jaw,.083,-.082),(-.042,.071,.084,-.085),
             (-.038,.072,.084,-.087),(-.034,.073,.084,-.089),
             (-.029,.074,.085,-.091),(-.021,.076,.086,-.094),
             (-.012,.077,.087,-.098),(-.004,.077,.087,-.101),
             (.002,.077,.088,-.102),(.010,.078,.090,-.103),
             (.017,.078,.091,-.104),(.032,.079,.090,-.103),
             (.049,.078,.086,-.099),(.068,.074,.080,-.093),
             (.084,.066,.067,-.081),(.105,.047,.042,-.061),(.115,.021,.018,-.03)]

    def section(y):
        for i,(h,w,front,back) in enumerate(profile[1:]):
            if h>=y:
                row=profile[i]
                u=(y-row[0])/(h-row[0])
                return [a+u*(b-a) for a,b in zip(row[1:],(w,front,back))]
        return profile[-1][1:]

    def face(x,y,c=None):
        w,front,back=section(y)
        if c is None:
            c=sqrt(max(0.,1.-(x/w)**2))
        z=-(front+back)*.5-(front-back)*.5*c
        if c>0:
            ax=abs(x)
            z-=.008*bump(ax-.043,.023)*bump(y+.022,.023)
            z+=.0045*bump(ax-.032,.019)*bump(y,.010)
            z-=.011*bump(x,.01)*bump(y+.016,.026)
            z-=.018*bump(x,.013)*bump(y+.033,.008)
            z-=.009*bump(ax-.010,.006)*bump(y+.038,.005)
            z-=.0028*bump(ax-.009,.009)*bump(y+.057,.005)
        return z

    colors=[]
    sections=[]
    count=58 if near else 32
    for y,w,front,back in profile:
        row=[]
        for j in range(count):
            t=m.tau*j/count
            x=w*sin(t)
            row.append((x,y,face(x,y,cos(t))))
            warmth=max(0.,cos(t))*bump(abs(x)-.041,.024)*bump(y+.029,.017)
            r,g,b=rgb(skin)
            colors.append((r,g*(1.-.08*warmth),b*(1.-.08*warmth)))
        sections.append(row)
    bridge(sections,colors,'Skin')

    def on_face(x,y,depth=0.):
        return (x,y,face(x,y)-depth)

    for s in (-1,1):
        oval(on_face(.008*s,-.040),(.003,.0014,.0015),tint(skin,.43),'Skin',6,3)
        with frame((s*.077,-.019,.004),yaw=-s*.26,pitch=.14):
            oval((0,0,0),(.012,.027,.016),tint(skin,.94),'Skin',12 if near else 8,6)
            oval((s*.009,0,.002),(.004,.018,.010),tint(skin,.74),'Skin',9,4)
            curve([(s*.007,-.019,.004),(s*.012,-.008,.012),(s*.012,.009,.011),
                   (s*.009,.021,.006),(s*.006,.019,-.007),(s*.009,.008,-.011)],
                  .0032,skin,'Skin',3 if near else 1,6)
            if near:
                strand([(s*.013,-.011,.002),(s*.013,.003,.006),
                        (s*.011,.011,.003),(s*.009,.015,-.003)],.0024,skin,6,'Skin')
            if not broad:
                oval((s*.011,-.021,-.004),(.0033,.0036,.0034),'eac587','Chrome',8,4)

        # Narrow almond-shaped lids wrap the orbit. Muted whites and an upper
        # lash shadow stay subtle in the medium shots.
        upper=[]
        lower=[]
        for i in range(9):
            u=i/8
            x=s*(.017+.029*u)
            y=-.002+.002*u
            upper.append(on_face(x,y+.0041*sin(pi*u),.00071))
            lower.append(on_face(x,y-.0032*sin(pi*u),.00066))
        mesh(lower+upper,[(i,i+1,i+10,i+9) if s>0 else (i,i+9,i+10,i+1)
                          for i in range(8)],'bdaba0','Skin',True)
        with frame(on_face(s*.031,-.0016,.001),yaw=-s*.336):
            oval((0,0,0),(.004,.0033,.0012),'30221e','Skin',9,4)
            if near:
                oval((0,0,-.001),(.0021,.0021,.0008),'191819','Skin',8,4)
                oval((-.001,.001,-.0017),(.00068,.00058,.0004),'e7dbca','Skin',5,3)
        strand(upper,.00123,hair,4,'Skin')
        strand(lower,.00078,tint(skin,.83),4,'Skin')
        brow=[on_face(s*x,y,.0013) for x,y in ((.012,.012),(.019,.014),(.032,.016),
                                                (.044,.016),(.055,.011))]
        strand(brow,.00265 if broad else .0019,tint(hair,1.26),5,'Skin')
        if glasses:
            rim=[(s*.033+.027*u,-.003+.018*v,-.100+.003*u*s) for u,v in circles(18)]
            curve(rim+[rim[0]],.0014,'363638','Skin',1,5)
            curve([(s*.059,.004,-.097),(s*.073,.004,-.068),(s*.084,.002,.004)],
                  .00155,'574738','Skin',2,5)
    if glasses:
        curve([(-.007,.002,-.1),(0,.0035,-.101),(.007,.002,-.1)],.0015,'463838','Skin',2,5)
    for dy,width,color in ((-.003,.0025,'b97364'),(.002,.0023,'9c564c'),(0,.00094,'763e39')):
        path=[on_face(i*.004,-.061+.002*(i/5)**2+dy,.001) for i in range(-5,6)]
        strand(path,width,color,5,'Skin')
    scalp(hair,style,near)
