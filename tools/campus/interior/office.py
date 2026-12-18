"""Two-storey atrium interior. The AX monitor is the origin of the floor plan."""
from geometry import *
from furniture import chair, chest, cup, fig, lamp, report, table, workstation
from people import staff


WHITE='f6f6f3'
REVEAL='ced7da'
ANODISED='527780'
TEAL='1e6372'
GALLERY=3.52
LOUNGE=(-4.48,0,-2.17)


def rug(w,d,r,y,col):
    # Subdivide the shaped outline so that chair legs and foliage cast contact
    # shadows. UVs keep a constant wool grain through the curved corners.
    cols,rows=int(w*8),int(d*8)
    vertices,faces=[],[]
    for j in range(rows+1):
        z=d*(.5-j/rows)
        dy=max(0.,abs(z)-d*.5+r)
        edge=w*.5-r+sqrt(max(0.,r*r-dy*dy))
        for i in range(cols+1):
            vertices.append(((2*i/cols-1)*edge,y,z))
            if i and j:
                k=j*(cols+1)+i
                faces.append((k-cols-2,k-cols-1,k,k-1))
    mesh(vertices,faces,col,'Broadloom')


def ring(r,w,y,h,col,finish='Paint',stretch=1.):
    profile=((r,y-h*.5),(r,y+h*.5),(r-w,y+h*.5),(r-w,y-h*.5),(r,y-h*.5))
    loop=circles(88 if r>1.2 else 48)
    rows=[[(u*radius,level,v*radius*stretch) for u,v in loop] for radius,level in profile]
    bridge(rows,col,finish,capped=False,smooth=False)


def curtain_wall(length,bays):
    for y,h in ((.065,.13),(1.05,.047),(3.28,.094),(3.48,.077),
                (4.59,.05),(6.89,.09)):
        box((0,y,0),(length,h,.102),'a6b8bf','Silver')
        box((0,y+.48*h,.019),(length,.011,.131),WHITE)
    box((0,3.388,0),(length,.17,.12),REVEAL)
    for i in range(bays+1):
        x=length*(i/bays-.5)
        box((x,3.54,0),(.068,7.08,.168),'95a7ad','Silver')
        box((x,3.54,.095),(.056,7.08,.036),'dae3e4','Paint')
        box((x-.026,3.54,.112),(.006,7.08,.013),'acbfc6','Chrome')
        if i%4==0 and 0<i<bays:
            slab((x,3.55,.19),(.254,7.1,.379),.036,WHITE,'Paint',.008)
            box((x,.069,.391),(.265,.137,.03),REVEAL,'Silver')


def rail(length,panels):
    quad((0,.53,0),length,1.041,'badde0','Glass')
    for h,r in ((.046,.021),(1.082,.024)):
        rod((-length/2,h,0),(length/2,h,0),r,'b3bbc1','Chrome',10)
    for i in range(panels+1):
        x=length*(i/panels-.5)
        rod((x,0,0),(x,1.082,0),.015,'adbdc0','Chrome')
        for h in (.16,.94):
            box((x,h,0),(.076,.035,.054),'90a8ae','Silver')


def track(x,start,end,y):
    z=(start+end)*.5
    box((x,y,z),(.126,.036,end-start),'333e44','Blackened')
    for sign in (-1,1):
        box((x+sign*.057,y-.017,z),(.008,.014,end-start),'838d8f','Silver')
    for j in range(int((end-start)/1.72)):
        for offset in (0,.089):
            k=start+j*1.72+.7+offset
            rod((x,y-.018,k),(x,y-.029,k),.031,'a1a8a8','Chrome')
            rod((x,y-.029,k),(x,y-.032,k),.022,'fdf8de','Warm')


def shell():
    # Pale terrazzo tiles continue underneath three separately woven areas.
    quad((0,0,.18),18.4,18.36,'d3d7d9','Terrazzo',(0,0,14,14),(136,136),True)
    for i in range(-7,8):
        n=1.2*i
        box((n,.0002,.18),(.004,.0004,18.36),'a0aaae',occludes=False)
        box((0,.0003,n),(18.4,.0004,.004),'a0aaae',occludes=False)
    with frame((-.67,0,2.82)):
        rug(7.33,9.96,1.22,.002,TEAL)
    with frame((-.69,0,3.058)):
        rug(5.52,8.81,1.93,.0038,'eaa34d')
    with frame((0,0,-9)):
        curtain_wall(18.4,12)
    with frame((-9.2,0,.18),yaw=pi/2):
        curtain_wall(18.36,12)
    with frame((9.2,0,.18),yaw=-pi/2):
        curtain_wall(18.36,12)
    # Slender reveals in the white acoustic ceiling.
    box((0,7.168,.18),(18.44,.136,18.38),WHITE)
    for i in range(-5,6):
        box((i*1.6,7.097,.18),(.005,.007,18.36),REVEAL)
    for x in (-8.165,-.754,1.33,3.574,6.524,8.488):
        track(x,-8.63,8.83,7.084)
    for x in (-6.59,-4.5):
        track(x,1.35,8.83,7.084)
    for x in (3.25,6.27,8.07):
        box((x,7.068,-2.38),(.167,.069,5.59),'cadbdf','Silver')
        box((x,7.029,-2.38),(.142,.018,5.49),'e5f6ff','Daylight')


def upper_facade(length,bays):
    # A deep white reveal sets the glass back from the floor edge.
    box((0,.209,0),(length,.418,.31),WHITE)
    box((0,3.287,0),(length,.481,.31),WHITE)
    box((0,3.546,.026),(length,.045,.16),'d7e7ff','Daylight')
    for j in range(bays+1):
        x=(j/bays-.5)*length
        if j in (0,bays) or j==1:
            box((x,1.73,0),(.197,2.642,.307),WHITE)
        else:
            box((x,1.73,-.061),(.042,2.64,.083),ANODISED,'Silver')
    for y in (.461,3.007):
        box((0,y,-.065),(length,.09,.085),ANODISED,'Silver')
    quad((0,1.731,-.064),length,2.501,'9ccbd1','Glass')


def mezzanine():
    box((0,3.356,-6.8),(18.36,.328,4.4),WHITE)
    box((5.767,3.356,-1.582),(6.834,.328,6.036),WHITE)
    for x,z,r in ((-.79,-4.872,.218),(8.379,.846,.152),(7.98,-5.18,.17),
                  (-7.893,-4.979,.221),(2.573,-4.685,.188)):
        rod((x,.01,z),(x,3.203,z),r,'bc8251' if x>8 else WHITE,
            'Walnut' if x>8 else 'Paint',24)
        rod((x,0,z),(x,.05,z),r+.008,'abb9be','Silver',24)
    with frame((5.767,GALLERY,1.215)):
        upper_facade(6.834,6)
    with frame((2.54,GALLERY,-1.698),yaw=-pi/2):
        upper_facade(5.841,5)
    with frame((.245,GALLERY,-4.669)):
        rail(4.33,4)
    with frame((-8.24,GALLERY,-4.669)):
        rail(1.88,2)
    for x,z,w in ((0,-4.96,17.3),(5.703,1.269,6.57)):
        box((x,3.173,z),(w,.024,.038),'fffce6','Warm')
    for x in (-7.16,-3.492,1.46,5.77,8.02):
        track(x,-8.78,-5.123,3.176)
    for x,z,yaw in ((3.768,-1.552,.0),(6.852,-1.552,.0),(-.673,-6.113,0)):
        with frame((x,GALLERY,z),yaw=yaw):
            table((1.982,.86))
            for side in (-1,1):
                with frame((side*.484,0,.748),yaw=.11*side):
                    chair()
                with frame((side*.534,.746,.113),yaw=-.08*side):
                    report()
    with frame((4.041,GALLERY,.232),yaw=-1.226):
        staff(5,'talk',.106)
    with frame((5.366,GALLERY,.072),yaw=1.377):
        staff(10,'tablet',.056)
    with frame((.688,GALLERY,-5.499),yaw=-pi/2):
        shelf(1.597,2,3)
        with frame((.211,.742,0)):
            fig(.625)
    for x,z in ((7.916,.377),(3.099,-3.576),(1.507,-5.198),(-6.16,-6.891)):
        with frame((x,GALLERY,z)):
            fig(1.759,'dde3e4')
def shelf(length,rows=3,cols=4):
    step=length/cols
    h=.355
    box((0,h*rows/2,-.141),(length,h*rows,.032),'8e7254','Walnut')
    for i in range(rows+1):
        box((0,h*i+.014,0),(length,.028,.325),'c79f78','Walnut')
    for i in range(cols+1):
        box(((i-cols*.5)*step,h*rows/2,0),(.025,h*rows,.319),'ba916d','Walnut')
    for j in range(rows):
        for i in range(cols):
            x=step*(i-cols*.5+.5)
            with frame((x,.029+j*h,0)):
                typ=(i+j*3)%4
                if typ==0:
                    for k in range(6):
                        u=-.183+.062*k
                        box((u,.144,0),(.059,.288,.245),
                            ('8a826f','435465','ede5d4','a18372')[k%4],'Paper')
                        box((u,.178,.123),(.039,.074,.005),'efeee4','Paper')
                        box((u,.065,.123),(.024,.011,.005),'252729','Polymer')
                if typ==1:
                    box((0,.094,0),(.448,.188,.26),'d4cbb8','Linen')
                    box((0,.109,.133),(.084,.037,.007),'b1afa9','Silver')
                    box((0,.109,.137),(.071,.024,.003),'4a4542','Polymer')
                if typ==2:
                    for k in range(4):
                        box((.009*k,.016+.033*k,0),(.293,.031,.24),
                            ('46505a','d4c7a7','8f9982','c6bda0')[k],'Paper')
                if typ==3:
                    rod((-.083,0,0),(-.083,.174,0),.062,'e5d8c1','Ceramic',12,.045)
                    rod((.097,0,0),(.097,.207,0),.055,'785b4b','Ceramic',12,.053)



def occasional_table(d,h):
    rod((0,.012,0),(0,.027,0),d*.233,'aeb7b8','Chrome',20)
    rod((0,.025,0),(0,h-.019,0),.024,'c2b4a2','Chrome',10)
    rod((0,h-.024,0),(0,h,0),d*.5,WHITE,'Paint',36)
    with frame((d*.166,h,0)):
        cup()


def club_seat():
    slab((0,.155,0),(.839,.266,.741),.281,'c6b9ab','Linen',.065,5)
    slab((0,.36,-.053),(.794,.174,.675),.218,'e7dbcd','Linen',.074,5)
    with frame((0,.522,.298),pitch=.125):
        slab((0,0,0),(.842,.541,.17),.076,'e2d9d2','Linen',.038,6)


def banquette():
    # A curved three-piece back, with piping following each individual cushion.
    with frame((-2.807,.006,2.166),yaw=-.19):
        for k in (-1,0,1):
            with frame((0,0,0),yaw=k*.604):
                for y,h,outer,inner,col in (
                    (.21,.38,1.373,.684,'d7dbda'),(.411,.147,1.397,.632,'eeeae5'),
                    (.554,.661,1.412,1.176,'eeebe7')):
                    b=min(.062,.4*h)
                    vertices=[]
                    for offset,r1,r2 in ((0.,outer-b,inner+b),(b,outer,inner),
                                          (h-b,outer,inner),(h,outer-b,inner+b)):
                        p=[]
                        for i in range(12):
                            a=(i/11-.5)*.599
                            p.append((-r1*cos(a),y-h*.5+offset,r1*sin(a)))
                        for i in range(12):
                            a=(.5-i/11)*.599
                            p.append((-r2*cos(a),y-h*.5+offset,r2*sin(a)))
                        vertices.append(list(reversed(p)))
                    bridge(vertices,col,'Linen')
        occasional_table(.479,.584)


def rotunda():
    with frame(LOUNGE):
        rug(5.125,5.125,2.541,.006,'edaa52')
        # A bridge joins the circular landing to the gallery.
        box((0,3.354,-2.371),(3.145,.323,.989),WHITE)
        rod((0,3.187,0),(0,GALLERY,0),2.551,WHITE,'Paint',84)
        ring(2.552,.126,3.548,.064,'e9eaea')
        ring(2.38,.081,3.171,.046,'fff1cd','Warm')
        ring(1.407,.036,3.166,.038,'fff0cf','Warm')
        for i in range(58):
            # The length of this low wall leaves a doorway to the gallery.
            with frame((0,0,0),yaw=(i-28.5)*.089):
                box((0,3.883,2.36),(.215,.726,.103),WHITE)
                box((0,4.255,2.36),(.221,.022,.112),REVEAL,'Silver')
        # Each white fin hangs from the common circular rail. Graduated
        # returns keep the view into the lower lounge and upper landing open.
        for j in range(74):
            a=(j/74-.5)*m.tau
            if 2.567<abs(a):
                continue
            front=-.68<a<1.895
            top=5.814-.654*sin(a-.103) if front else 6.792
            bottom=2.09+.478*sin(a+.39) if front else .012
            if j%6==0:
                top=6.792
                if not .085<a<1.403:
                    bottom=.012
            with frame((0,0,0),yaw=a):
                box((0,(bottom+top)*.5,2.547),(.043,top-bottom,.117),WHITE)
                box((0,(bottom+top)*.5,2.604),(.036,top-bottom,.009),'dbdedd','Silver')
        # Concentric recessed light troughs with polished returns.
        for r,w,y in ((3.188,.377,6.89),(2.502,.496,6.85),(.878,.194,6.891)):
            ring(r,w,y,.158,WHITE)
            ring(r-.038,w-.076,y-.084,.018,'fff3db','Warm')
            ring(r+.007,.017,y+.014,.167,'cbc8bf','Silver')
            for i in range(6):
                t=m.tau*i/6
                x,z=(r-w*.5)*cos(t),(r-w*.5)*sin(t)
                rod((x,y+.064,z),(x,7.098,z),.007,'646864','Chrome',6)
        ring(2.642,.191,6.799,.062,'e8e5dd')
        rod((0,6.923,0),(0,7.074,0),2.399,WHITE,'Paint',80)
        with frame((0,GALLERY,-.223)):
            table((2.09,.807))
            with frame((.283,0,.737),yaw=.116):
                chair()
                staff(6,look=-.184)
            with frame((-.635,0,-.708),yaw=pi-.13):
                chair()
            with frame((-.531,.746,.066)):
                report()
            with frame((.746,.746,.064)):
                cup()
        for x,y,z,h in ((-1.44,0,1.36,1.6),(-.943,GALLERY,1.104,1.676),
                        (1.475,GALLERY,-.355,1.303),(1.791,0,-.849,1.762)):
            with frame((x,y,z)):
                fig(h,'e6e7df')
        for x,z,a in ((-.783,.167,-1.05),(.798,-.842,2.637),(.939,.518,.973)):
            with frame((x,.006,z),yaw=a):
                club_seat()
        with frame((0,0,-.104)):
            occasional_table(.795,.419)


def pantry():
    with frame((-4.586,0,-7.274)):
        # Lower oak cabinet run, illuminated splashback and open crockery.
        for j in range(8):
            x=(j-3.5)*.509
            chest_depth=.54
            with frame((x,0,-.424)):
                chest(.505,.889,chest_depth,2)
        box((0,.921,-.418),(4.116,.064,.656),'d5b799','Walnut')
        box((0,1.467,-.726),(4.076,1.154,.043),'e3d8c4','Terrazzo')
        with frame((0,1.847,-.573)):
            shelf(4.083,2,7)
        box((0,1.838,-.422),(4.079,.038,.056),'fff4dc','Warm')
        with frame((1.414,.957,-.387)):
            fig(.525)
        box((-.585,1.145,-.453),(.473,.385,.314),'4d504c','Blackened')
        box((-.585,1.097,-.277),(.358,.236,.071),'1e292d','Polymer')
        with frame((-.554,.963,-.139)):
            cup()
        box((0,.504,1.004),(3.905,.974,.699),'a27554','Walnut')
        for j in range(54):
            box(((j-26.5)*.072,.504,1.367),(.044,.928,.04),'c79868','Walnut')
        slab((0,1.024,1.032),(4.049,.066,.955),.053,'decbb4','Terrazzo',.012)
        box((0,.983,1.444),(3.955,.028,.022),'ffe8bd','Warm')
        for x in (-1.346,-.452,.429,1.332):
            with frame((x,0,1.795)):
                rod((0,.694,0),(0,.755,0),.201,'d7ab7d','Walnut',24)
                for u,v in circles(4):
                    rod((.182*u,.015,.182*v),(.125*u,.695,.125*v),.015,'868885','Chrome')
                ring(.174,.018,.252,.021,'a9b3ad','Chrome')
        with frame((1.322,1.059,1.203)):
            cup()
        with frame((-.536,1.059,1.086)):
            lamp()


def glass_suite():
    with frame((5.075,0,-1.675)):
        rug(5.585,5.705,1.225,.006,'216e79')
        path=rounded(5.25,5.45,1.033,14)
        # The front centre panel is clear. Narrower leaves to either side
        # graduate from clear blue to satin, leaving a view across the table.
        for j,p in enumerate(path):
            q=path[(j+1)%len(path)]
            x,z=p
            dx,dz=q[0]-x,q[1]-z
            length=sqrt(dx*dx+dz*dz)
            count=max(1,round(length/1.094))
            for k in range(count):
                u=x+dx*k/count
                v=z+dz*k/count
                if u<0 and abs(v)<.847 and length>2.5:
                    # Sliding door pocket on the left return.
                    continue
                with frame((u,0,v),yaw=m.atan2(-dz,dx)):
                    width=length/count
                    for y,h in ((.049,.086),(3.105,.091)):
                        box((width/2,y,0),(width+.005,h,.069),ANODISED,'Silver')
                        box((width/2,y+h*.494,0),(width+.005,.007,.077),'afc3c7','Chrome')
                    if v>2.65 and length>2.:
                        quad((width/2,1.571,0),width,3.027,'85c2cd','Aqua')
                    else:
                        for y0,y1,finish,col in (
                            (.057,.679,'Aqua','6caebe'),(.679,.728,'Aqua','b7d5db'),
                            (.728,1.649,'Frost','b0d3d7'),(1.649,1.692,'Aqua','d3eeef'),
                            (1.692,3.069,'Aqua','7ab5bf')):
                            quad((width/2,(y0+y1)/2,0),width,y1-y0,col,finish)
                    if length>1. or j%15==0:
                        small=v>2.65 and length>2.
                        box((0,1.567,0),(.009 if small else .039,3.077,.019 if small else .052),
                            '74989e' if small else ANODISED,'Silver')
                        if small:
                            box((0,1.579,-.01),(.004,3.018,.004),'c7d7da','Chrome')
        for sign in (-1,1):
            x=-2.623+.067*sign
            rod((x,.84,.717),(x,1.638,.717),.016,'c4cbd0','Chrome')
            for y in (.899,1.582):
                rod((-2.623,y,.717),(x,y,.717),.01,'adbbbd','Chrome')
        # Continuous curved curtain with biased dark edges in the folds.
        pleats=132
        rows=[]
        colors=[]
        for y in (.053,1.754,3.076):
            row=[]
            for i in range(pleats+1):
                t=i/pleats
                a=-.49+t*2.157
                radius=.872+.072*cos(m.tau*t*24+.115*y)
                row.append((1.542+cos(a)*radius,y+(i%3)*.004,1.624+sin(a)*radius))
                colors.append(tint('358692',.832+.217*cos(m.tau*t*24)))
            rows.append(row)
        n=pleats+1
        faces=[(k,k+n,k+n+1,k+1) for i in range(2) for k in range(i*n,i*n+pleats)]
        mesh(rows[0]+rows[1]+rows[2],faces,colors,'Linen',True)
        # Narrow skylight and elliptical pendant above an oval stone table.
        slab((0,3.146,0),(5.399,.092,5.594),1.128,WHITE,'Paint',.015,12)
        ring(1.687,.071,2.545,.071,'d8cbc2','Silver',.462)
        ring(1.677,.054,2.507,.014,'fff0dc','Warm',.462)
        for x in (-1.501,1.501):
            for z in (-.318,.318):
                rod((x,2.578,z),(x,3.103,z),.004,'707374','Chrome',6)
        for x in (-1.001,1.001):
            rod((x,.016,0),(x,.714,0),.146,'aec1c6','Silver',20)
            rod((x,.007,0),(x,.04,0),.33,'acb3b6','Chrome',20)
        slab((0,.721,0),(3.526,.048,1.21),.576,'f8ece0','Terrazzo',.011,12)
        slab((0,.746,0),(.781,.008,.106),.025,'717f83','Silver')
        for side in (-1,1):
            for k in (-1,0,1):
                x=k*1.026
                person={(-1,0):8,(1,-1):9,(1,1):7}.get((side,k))
                with frame((x,.006,side*.955),yaw=(0 if side>0 else pi)+.05*k):
                    chair(meeting=True)
                    if person:
                        staff(person,look=.195*k-.145)
                if person:
                    with frame((x,.746,side*.352),yaw=.107*side):
                        report()
                    with frame((x+.276,.746,side*.313)):
                        cup('e8e6dc')
        for side in (-1,1):
            with frame((side*2.042,0,-.087),yaw=pi/2*side):
                chair(meeting=True)
        with frame((1.815,0,-1.711)):
            fig(1.779,'d5d7d8')


def divider(length,colour):
    # Recessed powder-coated trims, acoustic felt and pivoting desk clamps.
    with frame((0,.917,0),pitch=pi/2):
        slab((0,0,0),(length,.037,.531),.034,WHITE,'Paint',.005,4)
        slab((0,0,0),(length-.019,.042,.511),.029,colour,'Acoustic',.006,4)
    for side in (-1,1):
        x=side*(length*.5-.081)
        box((x,.719,0),(.029,.224,.055),'c9d4d5','Silver')
        box((x,.684,.024),(.026,.025,.125),'e3e6e8','Paint')


def studio_desks():
    # The central flight path stays empty from the entry to the live display.
    # Face-to-face benches on either side of it use independent chair headings.
    blue='90bccc'
    gold='edb24f'
    for i,x,z,yaw in ((1,0,0,0),(11,0,-.694,pi),
                      (2,1.451,4.802,-pi/2),(12,2.124,4.802,pi/2),
                      (3,-1.943,4.108,pi),(4,-1.943,4.789,0)):
        with frame((x,0 if i==1 else .004,z),yaw=yaw):
            workstation(i)
            with frame((.49 if i==1 else .025,.0,.916 if i==1 else .909),
                       yaw=.382 if i==1 else .064*sin(i)):
                chair(close=i==1)
                staff(i,look=.137 if i==1 else .128*cos(i))
    for x,z,yaw,w,col in ((0,-.347,0,2.274,gold),
                           (-1.943,4.448,0,1.887,blue),
                           (1.787,4.802,pi/2,1.884,gold),
                           (1.149,.079,pi/2,.845,blue),
                           (-1.149,.079,pi/2,.845,blue),
                           (-.985,4.887,pi/2,.866,gold),
                           (1.336,3.835,0,.859,blue)):
        with frame((x,0,z),yaw=yaw):
            divider(w,col)
    for x,z,yaw in ((-1.393,3.98,0),(2.283,4.163,pi/2),(-.693,-.584,pi)):
        with frame((x,.751,z),yaw=yaw):
            for i,col in enumerate(('e0d9c4','354958','bd9170','517a7e')):
                h=.205+.033*(i%3)
                box((.041*i,h*.5,0),(.037,h,.159),col,'Paper')
                box((.041*i,h*.642,.081),(.021,.068,.005),'f4e9d1','Paper')


def build():
    shell()
    mezzanine()
    rotunda()
    banquette()
    pantry()
    glass_suite()
    studio_desks()
    for x,z,h in ((-7.36,3.263,1.661),(-7.151,-6.534,1.897),(1.147,-4.039,1.652),
                  (7.941,3.577,2.061),(-5.524,6.661,1.821),(-1.278,-3.893,1.474)):
        with frame((x,0,z)):
            fig(h,'e7e5e1','587849')
    with frame((8.414,0,5.835),yaw=-pi/2):
        shelf(3.172,3,5)
        with frame((-.844,1.094,.036)):
            fig(.62)
