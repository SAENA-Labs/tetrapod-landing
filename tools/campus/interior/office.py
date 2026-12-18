"""Office fit-out, floor F15. Entrance at +Z, open west and rear glazing."""
from geometry import *
from furniture import chair, chest, cup, fig, lamp, report, table, workstation
from people import staff


bronze = '544f48'


def facade(length, bays):
    # The director composites the neighboring city behind the clear openings.
    box((0,.135,0),(length,.27,.098),'6b655c','Blackened')
    box((0,.231,.058),(length,.077,.022),'999084','Chrome')
    box((0,.277,.026),(length,.034,.189),'aa9d88','Silver')
    box((0,3.405,.012),(length,.214,.163),bronze,'Blackened')
    box((0,3.268,.014),(length,.061,.126),'7a7060','Silver')
    for i in range(bays+1):
        x=length*(i/bays-.5)
        box((x,1.765,.02),(.079,3.529,.128),'433f3a','Blackened')
        box((x,1.756,.092),(.052,3.442,.038),'4b453f','Blackened')
        box((x+.024,1.771,.108),(.004,3.293,.009),'958c80','Silver')
        if i>0 and i%4==0 and i<bays:
            slab((x,1.759,.115),(.338,3.518,.364),.025,'d6cfc1','Terrazzo',.012)
            box((x,.058,.301),(.343,.116,.028),'968e83','Silver')


def pendant(length, y=2.516):
    for s in (-1,1):
        x=s*(length*.403)
        rod((x,3.465,0),(x,3.502,0),.038,bronze,'Blackened',10)
        rod((x,y+.034,0),(x,3.482,0),.0043,'49413b','Chrome',6)
        rod((x,y+.028,0),(x,y+.075,0),.018,'bc965e','Chrome',8)
    box((0,y,0),(length,.068,.087),'75614c','Blackened')
    box((0,y-.009,0),(length-.009,.018,.089),'594c41','Blackened')
    box((0,y-.037,0),(length-.042,.013,.082),'fff5d1','Warm')
    box((0,y-.032,.045),(length-.041,.008,.002),'eadbbd','Warm')


def shell():
    # Fine floor subdivisions allow the window light and furniture to fall onto
    # the broadloom instead of sampling only the corners of a large floor plane.
    quad((0,0,.65),17,17.3,'948d8a','Carpet',(0,0,7.08,7.21),(180,179),True)
    with frame((0,0,-8)):
        facade(17,10)
    with frame((-8.5,0,.65),yaw=pi/2):
        facade(17.3,10)
    box((8.503,1.75,.65),(.108,3.502,17.3),'ccc6b9','Terrazzo')
    box((8.419,.063,.65),(.042,.126,17.29),'857b70','Silver')
    box((0,3.552,.65),(17.08,.104,17.35),'a69e8f')
    for i in range(11):
        x=1.543*(i-5)
        box((x,3.493,.65),(1.538,.014,17.30),'eee5d6')
    for sign in (-1,1):
        for k in (2.048,5.284,7.834):
            x=sign*k
            box((x,3.476,.65),(.064,.026,17.262),'70695f','Blackened')
            for d in (-1,1):
                box((x+d*.019,3.462,.65),(.009,.007,17.23),'aea99d','Silver')
        for z in (-3.97,.416,5.494):
            with frame((sign*2.826,0,z)):
                pendant(2.533)
        with frame((sign*6.32,0,5.46)):
            pendant(1.824,2.65)
    for i in range(7):
        z=.54+(i-3)*2.526
        for x in (0,-4.567,4.567):
            rod((x,3.461,z),(x,3.487,z),.075,'948a7f','Silver',12)
            rod((x,3.457,z),(x,3.465,z),.057,'ffeac5','Warm',12)
    for z in (-5.3,-1.685,2.578,7.42):
        for x in (-5.9,3.251):
            box((x,3.465,z),(.462,.032,.463),'cac6ba','Silver')
            for k in range(4):
                size=.401-.079*k
                box((x,3.447-.009*k,z),(size,.016,size),
                    'ddd8ce' if k%2 else 'b3b0aa','Paint')


def cladding(length,h=3.479,n=23):
    box((0,h/2,0),(length,h,.093),'69513e','Walnut')
    for i in range(n):
        step=length/n
        box((step*(i+.5)-length*.5,h/2,.061),(step*.72,h,.054),
            tint('b3845c',rng.uniform(.89,1.11)),'Walnut')
    box((0,.054,.081),(length,.108,.039),'85776a','Blackened')


def glazing(length,panels,door=False):
    for y in (.043,2.687,3.424):
        box((0,y,0),(length,.066,.059),bronze,'Blackened')
    for j in range(panels+1):
        x=(j/panels-.5)*length
        box((x,1.742,0),(.037,3.485,.064),bronze,'Blackened')
    # Glass is excluded from the daylight-occlusion BVH.
    quad((0,1.738,0),length,3.439,'a6bbbc','Glass')
    quad((0,1.216,.002),length,.078,'e9e4d4','Glass')
    if door:
        for s in (-1,1):
            x=length*.5-length/panels+.062
            rod((x,.864,.067*s),(x,1.355,.067*s),.013,'bdb5aa','Chrome')
            for y in (.912,1.311):
                rod((x,y,0),(x,y,.071*s),.009,'b9b1a7','Chrome')


def conference():
    with frame((5.506,0,-.982),yaw=-pi/2):
        glazing(5.75,5,True)
    with frame((5.506,0,2.984),yaw=-pi/2):
        cladding(2.187)
    with frame((5.506,0,-4.525),yaw=-pi/2):
        cladding(1.349,n=16)
    with frame((6.994,0,4.083)):
        glazing(2.965,3)
    with frame((6.994,0,-5.196),yaw=pi):
        glazing(2.965,3)
    with frame((8.391,0,-.281),yaw=-pi/2):
        box((0,1.732,0),(4.939,3.46,.084),'c8baa6','Acoustic')
        box((0,1.616,.056),(1.75,.993,.045),'252627','Blackened')
        quad((0,1.616,.08),1.689,.95,'e0e3e4','LCD',(.001,.501,.499,.999))
        box((0,.936,.074),(.692,.063,.076),'303238','Blackened')
    with frame((6.99,0,-.551),yaw=pi/2):
        table((4.218,1.187))
        pendant(3.237,2.461)
        for s in (-1,1):
            for k in range(4):
                x=(k-1.5)*1.035
                with frame((x,0,s*.936),yaw=(0. if s>0 else pi)+.044*sin(k)):
                    chair(meeting=True)
                if k%2:
                    with frame((x,.746,s*.33),yaw=.111*s):
                        report()
        box((0,.749,0),(1.085,.006,.117),'5f5d5b','Blackened')
        with frame((-1.63,.746,0)):
            fig(.273,'b2aaa4')
    with frame((7.827,0,3.171)):
        fig(1.71,'dbd7c9')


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


def peripherals():
    for x,z,h in ((-7.47,3.245,2.11),(-7.651,-6.941,1.992),
                  (-5.949,1.938,1.626),(4.885,2.839,1.884),(7.645,7.364,2.148),
                  (4.579,-6.96,2.031),(-1.648,-5.063,1.663),(-6.266,7.725,2.327)):
        with frame((x,0,z)):
            fig(h,'d1caba',rng.choice(('536b42','53714b','658248')))
    with frame((-7.846,0,-2.699),yaw=pi/2):
        shelf(3.078,2,5)
        with frame((.848,.742,.023)):
            lamp()
        with frame((-.677,.742,.011)):
            fig(.624,'b8a798')
    with frame((8.101,0,5.992),yaw=-pi/2):
        shelf(2.883,4,5)
        with frame((-.854,1.448,0)):
            fig(.579)
    with frame((-6.676,0,5.401),yaw=pi/2):
        shelf(2.533,3)
        with frame((.612,1.093,0)):
            fig(.536)
    # Secondary work tables and storage in the foreground.
    with frame((2.948,0,8.358),yaw=-.052):
        table((2.469,.884))
        with frame((-.785,.746,-.064)):
            lamp()
        with frame((.173,.746,.086)):
            report()
        with frame((.777,.746,.056)):
            cup()
        with frame((.59,0,-.759),yaw=pi+.123):
            chair(meeting=True)
    with frame((-3.559,0,8.292),yaw=.024):
        shelf(3.032,2,5)
        with frame((1.135,.742,.02)):
            fig(.635)
    with frame((-1.243,0,-7.264)):
        for i in range(5):
            with frame((.635*i,0,0)):
                chest(.632,.663,.543,2)
        box((1.274,.683,0),(3.189,.044,.568),'d1ad84','Walnut')
        with frame((.184,.707,.084)):
            lamp()
        with frame((2.17,.707,.013)):
            fig(.476)


def build():
    shell()
    conference()
    peripherals()
    # A straight walk from the glass to the AX monitor stays clear at X=0.
    # The desk and seat use independent headings for natural posture.
    team=[
        (1,0.,0.,0.,.490,.916,.382,.137),
        (2,-3.028,5.503,pi/2,0.,.901,-.021,-.069),
        (3,3.059,5.419,-pi/2,-.021,.919,.034,.087),
        (4,-3.069,.683,-.089,.045,.909,-.134,-.208),
        (6,-5.293,-.196,pi-.019,.011,.904,.029,-.077),
        (7,3.063,.863,.034,.029,.917,-.04,-.192),
        (8,-3.736,5.503,-pi/2,0.,.927,.024,.101),
        (9,3.768,5.419,pi/2,0.,.908,-.047,.017),
        (11,-2.969,-3.847,.023,.017,.904,.037,-.064),
        (12,2.514,-3.801,-.063,0.,.891,-.081,.127)]
    for i,x,z,yaw,dx,dz,turn,look in team:
        with frame((x,0,z),yaw=yaw):
            workstation(i)
            with frame((dx,0,dz),yaw=turn):
                chair(close=i==1)
                staff(i,look=look)
    for x,z,orientation in ((-3.382,5.503,pi/2),(3.414,5.419,pi/2)):
        with frame((x,.864,z),yaw=orientation):
            box((0,0,0),(1.866,.571,.052),'958d82','Acoustic')
            box((0,.287,0),(1.876,.013,.052),'b4ac9c','Linen')
    for x in (-5.123,4.485):
        with frame((x,0,-3.958)):
            workstation(16 if x<0 else 14)
            with frame((-.083,0,.971),yaw=.277):
                chair()
    with frame((-1.784,0,1.526),yaw=1.136):
        staff(5,'talk',.107)
    with frame((4.412,0,1.432),yaw=1.113):
        staff(10,'tablet',.063)

