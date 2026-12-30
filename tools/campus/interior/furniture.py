"""Casework, chairs, displays and small personal objects for the office."""
from geometry import *


def fig(height, pot='dad2bf', foliage='496136'):
    # Branch tips follow a phyllotactic spiral. Each bent leaf has a raised rib.
    large = height>.68
    h = height*(.22 if large else .364)
    r = h*(.53 if large else .48)
    loft([(0,r*.81,r*.81,0,0),(.035*h,r*.86,r*.86,0,0),
          (h*.91,r,r,0,0),(h,r*.985,r*.985,0,0)],pot,
         'Terrazzo' if large else 'Ceramic',16)
    rod((0,h,0),(0,h+.002,0),r*.908,'483428','Plant',16)
    for branch in range(3):
        angle=branch*2.31
        tip=V((.097*sin(angle),.976-.117*branch,.104*cos(angle)))*height
        tip.y=max(tip.y,h+.16*height)
        foot=V((0,h,0))
        start=foot.lerp(tip,.32)
        start.x *= .53
        mid=foot.lerp(tip,.68)
        mid.z += .049*height
        curve([foot,start,mid,tip],.007*height,'6b5136','Plant',3,5)
        for j in range(10 if large else 7):
            f=j/(9 if large else 6)
            origin=(start.lerp(mid,f*2) if f<.5 else mid.lerp(tip,(f-.5)*2))
            u=2.39996*j+angle*.873
            direction=V((cos(u),0,sin(u)))
            tangent=V((-sin(u),0,cos(u)))
            length=height*rng.uniform(.092,.161)
            end=origin+length*(direction+Y*rng.uniform(.12,.78))
            rod(origin,end,.0025*height,'818043','Plant',4)
            side=length*rng.uniform(.27,.49)
            col=tint(foliage,rng.uniform(.75,1.44))
            points=[end]
            for t in (.32,.69):
                cross=end+length*t*direction+Y*length*(.35*sin(pi*t)-.16*t)
                for s in (-1,0,1):
                    points.append(cross+tangent*side*s+Y*length*(.14 if s==0 else s*.1))
            points.append(end+length*(direction-Y*.41))
            mesh(points,[(0,1,2),(0,2,3),(1,4,5,2),(2,5,6,3),(4,7,5),(5,7,6)],
                 [col if k not in (2,5) else tint(col,1.26) for k in range(8)],'Plant',True)


def cup(color='e7d6bc',close=False):
    h=.094
    n=22 if close else 12
    rod((0,0,0),(0,.006,0),.064,'b2805a','Walnut',n)
    loft([(.006,.034,.034,0,0),(.013,.042,.042,0,0),
          (.022,.045,.045,0,0),(h,.045,.045,0,0),(h+.001,.043,.043,0,0),
          (h,.041,.041,0,0),(h-.022,.041,.041,0,0)],color,'Ceramic',n)
    rod((0,h-.022,0),(0,h-.019,0),.0407,'4b301e','Ceramic',n)
    curve([(.042,h-.013,0),(.070,h-.018,0),(.075,h-.041,0),
           (.066,h-.056,0),(.042,.026,0)],.005,color,'Ceramic',4,n//2)


def lamp():
    rod((0,0,0),(0,.017,0),.067,'cdb388','Chrome',18)
    rod((0,.017,0),(0,.163,0),.059,'fff3cd','Warm',22)
    rod((0,.163,0),(0,.167,0),.059,'c7ae85','Chrome',22)
    rod((0,.167,0),(0,.168,0),.056,'fbecd0','Warm',22)


def task_lamp():
    rod((0,0,0),(0,.018,0),.076,'86776a','Chrome',14)
    beam((0,.015,0),(.047,.348,0),.011,.018,'5f5c55','Blackened')
    beam((.047,.348,0),(-.198,.429,.023),.014,.016,'716b5f','Chrome')
    for p in ((.047,.348,0),(-.198,.429,.023)):
        oval(p,(.014,.014,.014),'c8a679','Chrome',7,4)
    with frame((-.198,.398,.023),roll=.17):
        loft([(-.038,.071,.071,0,0),(.019,.038,.038,0,0),(.032,.023,.023,0,0)],
             'bcaa8f','Chrome',14)
        rod((0,-.039,0),(0,-.037,0),.068,'f4e6ca','Warm',14)


def stationery():
    rod((0,0,0),(0,.106,0),.042,'675d53','Blackened',12)
    for j in range(8):
        s,c=sin(j*2.39),cos(j*2.39)
        p=(.045*s,rng.uniform(.144,.193),.046*c)
        color=('c7aa6b','3b404a','dfe0d7','42547e')[j%4]
        rod((.019*s,.033,.018*c),p,.0042,color,'Paint',6)
        rod(p,(p[0],p[1]+.007,p[2]),.0041,'c9c5b9','Chrome',6)


def book(height=.032,cover='584f44',sheet=False):
    for k in (0,height-.003):
        box((0,.0015+k,0),(.194,.003,.264),cover,'Paper')
    box((-.096,height*.5,0),(.006,height,.264),cover,'Textile')
    box((0,height*.5,0),(.186,height-.003,.256),'e5e1d8','Paper')
    if sheet:
        quad((0,height+.0006,0),.167,.225,'ffffff','Book',floor=True)
    else:
        box((.038,height+.0002,.084),(.063,.0004,.016),'eadfcb','Paper')


def report(color='efede5'):
    for i in range(3):
        with frame((-.002*i,.00058*i,0),yaw=.039*(2-i)):
            box((0,.0004,0),(.205,.0007,.289),color,'Paper')
    quad((0,.0021,0),.201,.286,'ffffff','Book',floor=True)
    rod((.062,.0071,.012),(.09,.0071,.132),.0045,'273241','Blackened',7)


def chest(w=.44,h=.633,d=.583,count=2):
    rodcolor='9c988e'
    box((0,.026,0),(w-.047,.051,d-.063),'252524','Polymer')
    box((0,h/2+.018,0),(w,h-.04,d),'e5e8e7','Paint')
    span=(h-.068)/count
    for i in range(count):
        y=.047+span*(i+.5)
        with frame((0,y,d/2+.003), pitch=pi/2):
            slab((0,0,0),(w-.016,.019,span-.005),.008,'f8f7f5','Paint',.0025,4)
        box((0,y+span/2-.018,d/2+.013),(w*.405,.022,.005),'645e56','Blackened')
        box((0,y+span/2-.012,d/2+.019),(w*.401,.010,.012),rodcolor,'Chrome')


def chair(close=False,meeting=False):
    dark='d5d8da' if not meeting else '266273'
    n=20 if close else 12
    for i in range(5):
        with frame((0,0,0),yaw=i*m.tau/5+.14):
            beam((0,.132,0),(.27,.069,0),.029,.043,'4f5251','Blackened')
            rod((.27,.031,-.022),(.27,.031,.022),.031,'23252a','Polymer',n)
            if close:
                rod((.27,.031,-.024),(.27,.031,.024),.014,'474b4b','Blackened',10)
                rod((.27,.043,0),(.27,.085,0),.012,'92928b','Chrome')
    rod((0,.094,0),(0,.322,0),.036,'393b3d','Blackened',n)
    rod((0,.315,0),(0,.433,0),.024,'b8b8b6','Chrome',n)
    box((0,.411,0),(.19,.061,.318),'333638','Polymer')
    slab((0,.441,0),(.452,.041,.421),.056,'527077' if meeting else 'e0e3e5','Polymer',.006 if close else 0.,2)
    slab((0,.471,-.03),(.465,.065,.456),.071,dark,'Linen',.022 if close else 0.,2)
    curve([(0,.402,.079),(0,.418,.21),(0,.487,.264),
           (0,.653,.255),(0,.756,.269)],.029,'395d64' if meeting else 'dbdfe1','Polymer',3,6)
    for s in (-1,1):
        x=s*.249
        beam((s*.151,.423,0),(x,.51,.05),.027,.041,'484a4b','Blackened')
        box((x,.589,.048),(.029,.167,.041),'365964' if meeting else 'd7d9da','Polymer')
        slab((x,.667,.016),(.057,.022,.207),.021,'29454b' if meeting else 'b9bebe','Polymer',n=1)
    height=.492 if not meeting else .345
    # Bow the textile around the lumbar support. The rounded edge is traced
    # from the very same profile so the fabric ends inside the frame.
    with frame((0,.551+height*.5,.208),pitch=.137):
        cols=32 if close else 18
        rows=22 if close else 12
        def upholstery(g,f,face=0):
            corner=max(0.,1.-min(f,1.-f)*9.)
            width=.215+.009*sin(f*3.9)-.023*corner*corner
            x=(2*g-1)*width
            y=(f-.5)*height
            z=.009*face-.039*(g*2-1)**2-.029*sin(pi*f)+.012*sin(m.tau*f)
            return (x,y,z)
        for face in (-1,1):
            vertices=[upholstery(i/cols,j/rows,face) for j in range(rows+1) for i in range(cols+1)]
            faces=[]
            uv=[]
            for j in range(rows):
                for i in range(cols):
                    k=j*(cols+1)+i
                    indices=(k,k+1,k+2+cols,k+1+cols)
                    face_idx=indices if face>0 else tuple(reversed(indices))
                    faces.append(face_idx)
                    uv.append([(v%(cols+1)/cols*4,v//(cols+1)/rows*4) for v in face_idx])
            mesh(vertices,faces,'c7cbd1' if not meeting else '2b8391','Linen',True,uv)
        border=([upholstery(i/cols,0) for i in range(cols)]
                +[upholstery(1,j/rows) for j in range(rows)]
                +[upholstery(1-i/cols,1) for i in range(cols)]
                +[upholstery(0,1-j/rows) for j in range(rows)])
        curve(border+[border[0]],.015,dark,'Polymer',2 if close else 1,9 if close else 6)
        if close:
            slab((0,-.088,.019),(.32,.051,.014),.006,'b5bbc1','Polymer')
            box((0,-.116,.041),(.076,.114,.029),'dce1e6','Polymer')
            box((0,-.081,.057),(.035,.004,.003),'999891','Chrome')


def monitor(index,hero=False):
    # For the hero the Three.js canvas is attached in world space exactly at Z=0.
    w,h=(.68,.3825) if hero else (.594,.334125)
    cx=1.29 if hero else 1.21+.018*(index%3)
    with frame((0,cx,-.020), pitch=pi/2):
        slab((0,0,0),(w+.02,.030,h+.024),.014,'2b2c2d','Blackened',.003,4 if hero else 2)
        slab((0,-.022,0),(w*.76,.017,h*.74),.025,'373839','Polymer',.006,2)
    box((0,cx,-.0042),(w+.003,h+.003,.0023),'16191c','Polymer')
    if not hero:
        u,v=(index%2)*.5,((index//2)%2)*.5
        quad((0,cx,-.002),w,h,'f7fafb','LCD',(u+.001,v+.001,u+.499,v+.499))
    else:
        box((0,cx-h/2-.006,-.002),(.016,.0015,.001),'595b5f','Chrome')
        rod((w/2-.019,cx-h/2-.006,-.002),(w/2-.019,cx-h/2-.006,-.001),
            .00093,'b1dbff','Arctic',8)
        for i in range(30):
            box((-.215+i*.0143,cx+.095,-.051),(.009,.023,.002),'181a20','Polymer')
    slab((0,.755,-.022),(.231,.02,.175),.017,'404248','Blackened',.004)
    slab((0,(cx+.764)/2,-.075),(.055,cx-.756,.037),.007,'424549','Blackened')
    box((0,cx,-.058),(.095,.122,.045),'333333','Polymer')
    for sign in (-1,1):
        curve([(.096*sign,cx-.075,-.048),(.054*sign,.95,-.082),
               (.055*sign,.82,-.105),(.061*sign,.769,-.171),
               (.037*sign,.739,-.212)],.0036,'29292d','Polymer',4,5)
    slab((0,.748,-.212),(.183,.006,.059),.019,'474849','Polymer',.002)


def keyboard(hero):
    w=.411 if hero else .353
    slab((0,.008,0),(w,.016,.149),.012,'d9d9d4','Polymer',.003,2)
    quad((0,.0166,0),w-.008,.142,'ffffff','Keyboard',floor=True)
    if hero:
        # Match the printed legends in the generated UV atlas to each keycap.
        for j,units in enumerate(([1]*16,[2]+[1]*12+[2],[2]+[1]*11+[2],
                                  [2]+[1]*11+[2],[2]+[1]*10+[2],[2,2,2,6,2,2,2,2])):
            step=1000/sum(units)
            x=12
            for unit in units:
                u=(x+unit*step*.5)/1024
                v=(39+61*j)/384
                x+=unit*step
                key=(unit*step-4)/1024*(w-.008)
                cx,cz=(u-.5)*(w-.008),(v-.5)*.142
                slab((cx,.019,cz),(key,.0048,.0208),.002,'dddcd8','Polymer',.0011,1)
                du=(unit*step*.5-6)/1024
                quad((cx,.0215,cz),key-.0025,.017,'ffffff','Keyboard',
                     (u-du,v-.058,u+du,v+.058),floor=True)


def mouse():
    oval((0,.017,0),(.035,.022,.057),'e0e0da','Polymer',12,6)
    box((0,.034,-.021),(.001,.002,.056),'9d9992','Paint')
    rod((-.003,.036,-.021),(.003,.036,-.021),.006,'55595c','Blackened',9)


def table(size,hero=False):
    width,depth=size
    slab((0,.721,0),(width,.048,depth),.016,'f7f9f9','Paint',.004,3 if hero else 1)
    # The grid allows small contact shadows from objects on the desktop.
    quad((0,.74525,0),width-.014,depth-.014,'f7f9f9','Paint',
         ((-width+.014)*.5+.5,(-depth+.014)*.5+.5,(width-.014)*.5+.5,(depth-.014)*.5+.5),
         (52,22) if hero else (15,7),True)
    box((0,.641,-depth*.281),(width-.157,.092,.09),'53514e','Blackened')
    for s in (-1,1):
        x=s*(width*.5-.061)
        box((x,.673,0),(.044,.041,depth-.091),'cfd8da','Paint')
        for d in (-1,1):
            z=d*(depth*.5-.065)
            box((x,.352,z),(.044,.683,.044),'ccdbdd','Paint')
            rod((x,0,z),(x,.019,z),.019,'292a2b','Polymer',7)


def workstation(index):
    hero=index==1
    w,d=(2.27,.94) if hero else (1.885,.873)
    with frame((0,0,.133)):
        table((w,d),hero)
    monitor(index,hero)
    with frame((.222 if hero else -.056,.746,.445 if hero else .444),
               yaw=.347 if hero else .014):
        keyboard(hero)
    with frame((.468 if hero else .184,.746,.399),yaw=.198 if hero else .005):
        mouse()
    if hero:
        with frame((-.786,0,.221)):
            chest(.474,.653,.617)
        with frame((-.69,.746,.036)):
            fig(.367,'d5cbb3','698149')
        with frame((-.535,.746,.026)):
            lamp()
        with frame((-.421,.746,.317),yaw=.203):
            cup('f2e3ce',True)
        with frame((-.85,.746,.393),yaw=-.108):
            book(.046,'745f47')
            with frame((.013,.046,0),yaw=.067):
                book(.023,'f4e8d1',True)
        with frame((.849,.746,.427),yaw=.169):
            report()
        with frame((.702,.746,.08)):
            stationery()
        with frame((.886,.746,.073)):
            task_lamp()
        with frame((-.192,.746,.396),yaw=.166):
            slab((0,.005,0),(.078,.01,.154),.013,'373736','Blackened',.002)
            slab((0,.011,0),(.072,.002,.147),.012,'181c24','Polymer')
            box((0,.0122,.061),(.029,.0005,.0016),'888884','Paint')
        with frame((.96,0,.233),yaw=-.16):
            slab((0,.167,0),(.216,.328,.321),.028,'956e4c','Textile',.007)
            for x in (-.069,.069):
                curve([(x,.247,-.099),(x,.428,-.065),(x,.479,0),(x,.428,.065),
                       (x,.247,.099)],.008,'6e452e','Polymer',4,6)
    else:
        side=1 if index%2 else -1
        with frame((side*.664,0,.172)):
            chest(.342,.611,.54,3 if index%3 else 2)
        with frame((-.419,.746,.041),yaw=.052*index):
            cup(('f5e8c9','78909c','d3bbaa')[index%3])
        with frame((-.601,.746,.408),yaw=-.11*side):
            if index%3:
                report()
            else:
                book(.028,'5f5953')
        with frame((.625,.746,.035)):
            (task_lamp,stationery,lamp)[index%3]()
        if index%2:
            with frame((-.749,.746,-.081)):
                fig(.35,'b39881','668453')
        if index%3==1:
            with frame((.619,.746,.383),yaw=-.114):
                book(.033,'808780',True)
                with frame((-.026,.033,0),yaw=.207):
                    book(.014,'ded9ca')

