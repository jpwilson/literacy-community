"""
Seed rich mock data: 30 districts, 30+ users, conversations, messages.
"""
import random
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.utils import timezone
from rest_framework.authtoken.models import Token
from districts.models import District
from members.models import MemberProfile, ProblemStatement, MemberProblemStatement
from messaging.models import Conversation, Message
from datetime import timedelta


EXTRA_DISTRICTS = [
    {"name": "Miami-Dade County Public Schools", "state": "FL", "district_type": "urban", "total_students": 345000, "free_reduced_lunch_pct": 73.0, "esl_pct": 22.0, "minority_pct": 92.0, "iep_pct": 12.0, "per_pupil_expenditure": 11800, "nces_id": "1200390"},
    {"name": "Clark County SD", "state": "NV", "district_type": "urban", "total_students": 310000, "free_reduced_lunch_pct": 62.0, "esl_pct": 18.5, "minority_pct": 76.0, "iep_pct": 10.5, "per_pupil_expenditure": 10200, "nces_id": "3200030"},
    {"name": "Fairfax County Public Schools", "state": "VA", "district_type": "suburban", "total_students": 188000, "free_reduced_lunch_pct": 30.0, "esl_pct": 27.5, "minority_pct": 62.0, "iep_pct": 13.5, "per_pupil_expenditure": 16500, "nces_id": "5100390"},
    {"name": "Broward County Public Schools", "state": "FL", "district_type": "urban", "total_students": 256000, "free_reduced_lunch_pct": 58.0, "esl_pct": 14.0, "minority_pct": 78.0, "iep_pct": 14.0, "per_pupil_expenditure": 11200, "nces_id": "1200870"},
    {"name": "Montgomery County Public Schools", "state": "MD", "district_type": "suburban", "total_students": 162000, "free_reduced_lunch_pct": 36.0, "esl_pct": 22.0, "minority_pct": 68.0, "iep_pct": 12.0, "per_pupil_expenditure": 17800, "nces_id": "2400090"},
    {"name": "Boston Public Schools", "state": "MA", "district_type": "urban", "total_students": 49000, "free_reduced_lunch_pct": 72.0, "esl_pct": 32.0, "minority_pct": 86.0, "iep_pct": 21.0, "per_pupil_expenditure": 25400, "nces_id": "2502790"},
    {"name": "Minneapolis Public Schools", "state": "MN", "district_type": "urban", "total_students": 32000, "free_reduced_lunch_pct": 65.0, "esl_pct": 26.0, "minority_pct": 72.0, "iep_pct": 18.0, "per_pupil_expenditure": 18600, "nces_id": "2718030"},
    {"name": "Portland Public Schools", "state": "OR", "district_type": "urban", "total_students": 45000, "free_reduced_lunch_pct": 44.0, "esl_pct": 12.0, "minority_pct": 52.0, "iep_pct": 15.0, "per_pupil_expenditure": 14800, "nces_id": "4126450"},
    {"name": "Wake County Public Schools", "state": "NC", "district_type": "suburban", "total_students": 160000, "free_reduced_lunch_pct": 35.0, "esl_pct": 13.5, "minority_pct": 56.0, "iep_pct": 12.0, "per_pupil_expenditure": 10400, "nces_id": "3704640"},
    {"name": "San Francisco USD", "state": "CA", "district_type": "urban", "total_students": 50000, "free_reduced_lunch_pct": 55.0, "esl_pct": 30.0, "minority_pct": 85.0, "iep_pct": 12.0, "per_pupil_expenditure": 19200, "nces_id": "0634410"},
    {"name": "Mesa Public Schools", "state": "AZ", "district_type": "suburban", "total_students": 62000, "free_reduced_lunch_pct": 52.0, "esl_pct": 14.0, "minority_pct": 55.0, "iep_pct": 11.0, "per_pupil_expenditure": 8600, "nces_id": "0405810"},
    {"name": "Jefferson County Public Schools", "state": "KY", "district_type": "urban", "total_students": 96000, "free_reduced_lunch_pct": 62.0, "esl_pct": 12.5, "minority_pct": 55.0, "iep_pct": 14.0, "per_pupil_expenditure": 12800, "nces_id": "2103960"},
    {"name": "Anchorage SD", "state": "AK", "district_type": "urban", "total_students": 44000, "free_reduced_lunch_pct": 42.0, "esl_pct": 16.0, "minority_pct": 56.0, "iep_pct": 15.5, "per_pupil_expenditure": 16800, "nces_id": "0200030"},
    {"name": "Appalachian Regional SD", "state": "WV", "district_type": "rural", "total_students": 1800, "free_reduced_lunch_pct": 78.0, "esl_pct": 1.0, "minority_pct": 5.0, "iep_pct": 22.0, "per_pupil_expenditure": 12400, "nces_id": "5400090"},
    {"name": "Pine Ridge School District", "state": "SD", "district_type": "rural", "total_students": 2400, "free_reduced_lunch_pct": 95.0, "esl_pct": 45.0, "minority_pct": 97.0, "iep_pct": 18.0, "per_pupil_expenditure": 11000, "nces_id": "4603570"},
    {"name": "Navajo Nation Schools", "state": "AZ", "district_type": "rural", "total_students": 3200, "free_reduced_lunch_pct": 92.0, "esl_pct": 65.0, "minority_pct": 98.0, "iep_pct": 16.0, "per_pupil_expenditure": 13400, "nces_id": "0400030"},
    {"name": "Gwinnett County Public Schools", "state": "GA", "district_type": "suburban", "total_students": 180000, "free_reduced_lunch_pct": 53.0, "esl_pct": 18.0, "minority_pct": 74.0, "iep_pct": 11.0, "per_pupil_expenditure": 10200, "nces_id": "1301680"},
    {"name": "Seattle Public Schools", "state": "WA", "district_type": "urban", "total_students": 49000, "free_reduced_lunch_pct": 33.0, "esl_pct": 14.0, "minority_pct": 55.0, "iep_pct": 15.0, "per_pupil_expenditure": 20600, "nces_id": "5312510"},
]


SEED_AVATARS = {
    "maria_garcia": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face",
    "james_wilson": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
    "aisha_johnson": "https://images.unsplash.com/photo-1531123897727-8a7a603fac07?w=200&h=200&fit=crop&crop=face",
    "david_chen": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=face",
    "sarah_miller": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face",
    "admin_user": None,
}

EXTRA_USERS = [
    {"username": "patricia_williams", "first_name": "Patricia", "last_name": "Williams", "role_title": "Director of Early Childhood Literacy", "bio": "Former kindergarten teacher turned district leader. I've spent 22 years studying how young children acquire reading skills, and I'm now leading a district-wide phonics initiative that has raised K-2 reading scores by 15 percentage points in two years.", "years": 22, "district": "Miami-Dade County Public Schools", "problems": [1, 2, 8], "avatar_url": "https://images.unsplash.com/photo-1531123897727-8a7a603fac07?w=200&h=200&fit=crop&crop=face"},
    {"username": "robert_thompson", "first_name": "Robert", "last_name": "Thompson", "role_title": "Chief Academic Officer", "bio": "Led the turnaround of three underperforming districts. My approach combines structured literacy with culturally responsive teaching to create inclusive reading environments. Currently overseeing a $12M federal literacy grant.", "years": 25, "district": "Clark County SD", "problems": [3, 4, 9], "avatar_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face"},
    {"username": "linda_martinez", "first_name": "Linda", "last_name": "Martinez", "role_title": "Bilingual Literacy Coordinator", "bio": "Daughter of immigrants, fluent in Spanish and English. I design dual-language literacy programs that honor students' home languages while building strong English reading skills. Our bilingual students now outperform their peers on state assessments.", "years": 14, "district": "Houston ISD", "problems": [6, 7, 1], "avatar_url": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face"},
    {"username": "michael_brown", "first_name": "Michael", "last_name": "Brown", "role_title": "Literacy Technology Specialist", "bio": "Former software engineer who pivoted to education. I bridge the gap between EdTech and evidence-based reading instruction. Created our district's adaptive reading platform that personalizes phonics instruction for 35,000 students.", "years": 8, "district": "Fairfax County Public Schools", "problems": [5, 1, 4], "avatar_url": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face"},
    {"username": "jennifer_davis", "first_name": "Jennifer", "last_name": "Davis", "role_title": "Reading Intervention Specialist", "bio": "Certified Wilson Reading System instructor with deep expertise in dyslexia intervention. I've trained 200+ teachers in structured literacy and built a multi-tiered support system that catches struggling readers before they fall behind.", "years": 16, "district": "Broward County Public Schools", "problems": [2, 8, 10], "avatar_url": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&crop=face"},
    {"username": "william_jackson", "first_name": "William", "last_name": "Jackson", "role_title": "Deputy Superintendent for Instruction", "bio": "Equity-focused leader dedicated to ensuring every child reads on grade level by third grade. Our district's Black and Latino students have closed the reading gap by 8 points under my leadership. Every child deserves access to excellent literacy instruction.", "years": 20, "district": "Montgomery County Public Schools", "problems": [3, 9, 4], "avatar_url": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face"},
    {"username": "elizabeth_white", "first_name": "Elizabeth", "last_name": "White", "role_title": "Literacy Curriculum Designer", "bio": "Published author of three books on reading instruction. I design curriculum that weaves together phonemic awareness, fluency, vocabulary, and comprehension in engaging, culturally relevant contexts. Currently piloting a new K-5 curriculum framework.", "years": 18, "district": "Boston Public Schools", "problems": [1, 8, 5], "avatar_url": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face"},
    {"username": "christopher_harris", "first_name": "Christopher", "last_name": "Harris", "role_title": "Family Literacy Program Director", "bio": "I believe literacy begins at home. My team runs evening and weekend family literacy workshops in 15 community centers, reaching over 3,000 families annually. We've seen a 40% increase in home reading time among participating families.", "years": 12, "district": "Minneapolis Public Schools", "problems": [7, 3, 6], "avatar_url": "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&crop=face"},
    {"username": "jessica_clark", "first_name": "Jessica", "last_name": "Clark", "role_title": "Adolescent Literacy Coordinator", "bio": "Passionate about reaching teens who've been let down by the system. I design high-interest, high-impact reading interventions for middle and high school students. Our program has helped 500+ students gain 2+ reading levels in a single year.", "years": 11, "district": "Portland Public Schools", "problems": [9, 3, 4], "avatar_url": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face"},
    {"username": "daniel_lewis", "first_name": "Daniel", "last_name": "Lewis", "role_title": "Data and Assessment Lead", "bio": "Former statistician who fell in love with education research. I help districts use reading assessment data to drive instructional decisions. Developed a predictive model that identifies at-risk readers with 92% accuracy by the end of kindergarten.", "years": 9, "district": "Wake County Public Schools", "problems": [5, 2, 10], "avatar_url": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop&crop=face"},
    {"username": "amanda_robinson", "first_name": "Amanda", "last_name": "Robinson", "role_title": "Science of Reading Coach", "bio": "On a mission to bring the science of reading to every classroom. Certified LETRS facilitator who has trained 400+ teachers in the past three years. I believe in meeting teachers where they are and guiding them toward evidence-based practice.", "years": 13, "district": "San Francisco USD", "problems": [8, 4, 10], "avatar_url": "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&h=200&fit=crop&crop=face"},
    {"username": "matthew_walker", "first_name": "Matthew", "last_name": "Walker", "role_title": "Special Education Literacy Lead", "bio": "Every student can learn to read. I specialize in literacy instruction for students with learning disabilities, designing individualized programs that combine Orton-Gillingham methods with assistive technology. Our IEP goal attainment rate is 89%.", "years": 15, "district": "Mesa Public Schools", "problems": [2, 10, 5], "avatar_url": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=face"},
    {"username": "ashley_young", "first_name": "Ashley", "last_name": "Young", "role_title": "Library and Media Services Director", "bio": "Libraries are the heart of literacy. I've transformed our school libraries into vibrant literacy hubs with maker spaces, author visits, and culturally diverse collections. Library usage is up 60% since I redesigned our spaces and programming.", "years": 10, "district": "Jefferson County Public Schools", "problems": [7, 5, 9], "avatar_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face"},
    {"username": "joshua_king", "first_name": "Joshua", "last_name": "King", "role_title": "Indigenous Literacy Program Coordinator", "bio": "Working to preserve and strengthen Indigenous languages while building English literacy. Our culturally grounded approach incorporates oral storytelling traditions, native language primers, and community elder involvement in reading instruction.", "years": 14, "district": "Pine Ridge School District", "problems": [6, 7, 3], "avatar_url": "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=200&h=200&fit=crop&crop=face"},
    {"username": "stephanie_wright", "first_name": "Stephanie", "last_name": "Wright", "role_title": "Rural Literacy Outreach Director", "bio": "Born and raised in Appalachia. I know firsthand the literacy challenges facing rural communities — limited resources, teacher shortages, and geographic isolation. Running mobile literacy vans and virtual tutoring programs reaching 12 counties.", "years": 17, "district": "Appalachian Regional SD", "problems": [2, 4, 7], "avatar_url": "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=200&h=200&fit=crop&crop=face"},
    {"username": "andrew_lopez", "first_name": "Andrew", "last_name": "Lopez", "role_title": "Instructional Coaching Director", "bio": "Building a coaching culture where teachers support each other in improving reading instruction. Designed a peer observation model where teachers visit each other's classrooms weekly and engage in structured literacy learning walks.", "years": 16, "district": "Gwinnett County Public Schools", "problems": [4, 10, 1], "avatar_url": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face"},
    {"username": "nicole_hill", "first_name": "Nicole", "last_name": "Hill", "role_title": "Literacy Assessment Coordinator", "bio": "Data-driven decision maker with a heart for struggling readers. I build assessment systems that help teachers understand exactly where each student is in their reading development and what instructional moves will help them grow.", "years": 11, "district": "Seattle Public Schools", "problems": [5, 2, 8], "avatar_url": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=face"},
    {"username": "kevin_scott", "first_name": "Kevin", "last_name": "Scott", "role_title": "Community Literacy Partnership Manager", "bio": "Forging partnerships between schools, libraries, nonprofits, and businesses to create a web of literacy support. Currently managing 25 community partnerships that provide tutoring, book donations, and summer reading programs.", "years": 13, "district": "Denver Public Schools", "problems": [7, 9, 3], "avatar_url": "https://images.unsplash.com/photo-1463453091185-61582044d556?w=200&h=200&fit=crop&crop=face"},
    {"username": "rachel_green", "first_name": "Rachel", "last_name": "Green", "role_title": "Phonics and Foundational Skills Lead", "bio": "Structural linguist turned reading teacher. I develop systematic phonics curricula grounded in the latest research on orthographic mapping. Trained in UFLI Foundations, Wilson, and Heggerty and love finding what works for each student.", "years": 10, "district": "Atlanta Public Schools", "problems": [8, 2, 1], "avatar_url": "https://images.unsplash.com/photo-1489424731370-b6986c244509?w=200&h=200&fit=crop&crop=face"},
    {"username": "brian_adams", "first_name": "Brian", "last_name": "Adams", "role_title": "High School Literacy Coach", "bio": "Content area literacy champion. I help math, science, social studies, and CTE teachers integrate reading and writing strategies into their instruction. Literacy isn't just the English teacher's job — it's everyone's responsibility.", "years": 14, "district": "Cobb County SD", "problems": [9, 4, 5], "avatar_url": "https://images.unsplash.com/photo-1504593811423-6dd665756598?w=200&h=200&fit=crop&crop=face"},
    {"username": "michelle_carter", "first_name": "Michelle", "last_name": "Carter", "role_title": "Newcomer Literacy Specialist", "bio": "Serving refugee and immigrant families in our schools. Fluent in French, Swahili, and Arabic. I create welcoming literacy environments where newcomer students can develop English reading skills while maintaining pride in their home languages.", "years": 9, "district": "Anchorage SD", "problems": [6, 3, 7], "avatar_url": "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop&crop=face"},
    {"username": "ryan_mitchell", "first_name": "Ryan", "last_name": "Mitchell", "role_title": "Literacy Grant Writer and Program Evaluator", "bio": "Secured $8M+ in literacy funding over the past five years. I not only write winning grants but design the evaluation frameworks that prove our programs work. Data tells the story of impact — I make sure districts can tell that story compellingly.", "years": 12, "district": "Los Angeles USD", "problems": [3, 10, 7], "avatar_url": "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=200&h=200&fit=crop&crop=face"},
    {"username": "laura_navajo", "first_name": "Laura", "last_name": "Benally", "role_title": "Diné Language and Literacy Coordinator", "bio": "Preserving the Diné (Navajo) language through bilingual literacy education. Developed the first K-3 Diné-English dual literacy curriculum used across reservation schools. Language is identity — and every child deserves to read in the language of their heart.", "years": 20, "district": "Navajo Nation Schools", "problems": [6, 7, 1], "avatar_url": "https://images.unsplash.com/photo-1499952127939-9bbf5af6c51c?w=200&h=200&fit=crop&crop=face"},
    {"username": "thomas_reed", "first_name": "Thomas", "last_name": "Reed", "role_title": "Professional Development Coordinator", "bio": "Designing teacher learning experiences that actually change practice. I moved away from one-shot workshops to year-long learning cohorts where teachers study reading science, try new strategies, and reflect together. Retention of new practices is up 70%.", "years": 15, "district": "Plano ISD", "problems": [4, 8, 10], "avatar_url": "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&crop=face"},
]


SAMPLE_CONVERSATIONS = [
    {
        "users": ["maria_garcia", "jennifer_davis"],
        "messages": [
            ("maria_garcia", "Hi Jennifer! I saw your work on Wilson Reading System training. We're looking to implement something similar in Chicago. Would love to pick your brain about how you scaled it across so many teachers."),
            ("jennifer_davis", "Maria! Great to hear from you. We started small — trained 10 teacher leaders first, then used a train-the-trainer model. The key was getting principal buy-in early. Happy to share our implementation timeline."),
            ("maria_garcia", "That's exactly what I was thinking. Our principals are on board but we need a realistic phased approach. How long did the initial cohort training take?"),
            ("jennifer_davis", "The initial LETRS training was 8 months (2 hours every other week). Then those teachers practiced for a semester before becoming trainers themselves. We added coaching observations too. Want me to send you our PD calendar?"),
            ("maria_garcia", "That would be incredibly helpful. We have a board presentation next month and a concrete timeline would strengthen our proposal significantly."),
        ]
    },
    {
        "users": ["james_wilson", "thomas_reed"],
        "messages": [
            ("james_wilson", "Thomas, I heard your PD cohort model has been getting great results. We're struggling with the typical problem — teachers attend workshops and then nothing changes in the classroom."),
            ("thomas_reed", "Oh, I know that pain well. The game-changer for us was embedding practice between sessions. Teachers try a strategy, video themselves, and bring the clip to discuss with their cohort."),
            ("james_wilson", "Video? How did you get teachers comfortable with that?"),
            ("thomas_reed", "Started with volunteers who were already strong teachers. Once their colleagues saw the growth, others wanted in. We also made it clear the videos were for learning, not evaluation. Completely separate from performance reviews."),
            ("james_wilson", "Smart approach. Would your team be open to a virtual visit? I'd love our coaches to see this in action."),
            ("thomas_reed", "Absolutely! We actually host observation days quarterly. Next one is in April. I'll send you the registration link."),
        ]
    },
    {
        "users": ["aisha_johnson", "william_jackson"],
        "messages": [
            ("aisha_johnson", "William, your equity work in Montgomery County is exactly what we're trying to achieve in Houston. An 8-point gap closure is remarkable. What's the secret?"),
            ("william_jackson", "No secret — just relentless focus and refusing to accept the status quo. We started by disaggregating our reading data at the student level and ensuring our strongest teachers were in the schools that needed them most."),
            ("aisha_johnson", "Moving teachers is politically tricky. How did you navigate that?"),
            ("william_jackson", "We didn't force transfers. We created incentives — stipends, reduced class sizes, extra planning time, dedicated coaching support. The best teachers CHOSE to move because we made those positions desirable."),
            ("aisha_johnson", "I love that approach. Carrots, not sticks. Did you face pushback from affluent schools losing those teachers?"),
            ("william_jackson", "Some, yes. But we invested in growing talent everywhere. The schools that 'lost' teachers got strong new hires and mentoring support. And we were transparent about the WHY — it's about equity for all kids."),
            ("aisha_johnson", "This is gold. Would you be willing to present to our school board? Having an outside voice share what's possible could be powerful."),
        ]
    },
    {
        "users": ["david_chen", "michael_brown"],
        "messages": [
            ("david_chen", "Michael! Fellow tech-in-education person here. I'm fascinated by your adaptive reading platform. We're building something similar for our coaching observations. What stack are you using?"),
            ("michael_brown", "Hey David! We built on top of an existing assessment platform and added ML-powered recommendation engine. Python backend with a React frontend. The adaptive piece uses item response theory to sequence phonics skills."),
            ("david_chen", "That's exactly what I was hoping to hear. We've been struggling with off-the-shelf products that don't align with our curriculum. Building custom seems like the way to go."),
            ("michael_brown", "Definitely, if you have the technical capacity. The hardest part wasn't the code — it was working with reading scientists to get the skill progressions right. You need a strong content team alongside your developers."),
        ]
    },
    {
        "users": ["sarah_miller", "stephanie_wright"],
        "messages": [
            ("sarah_miller", "Stephanie! Another rural literacy warrior! Your mobile literacy vans are brilliant. We're so spread out in Harlan County that getting resources to families is our biggest challenge."),
            ("stephanie_wright", "Sarah, I totally understand! The van was a game-changer. We converted an old bookmobile and added Wi-Fi hotspots, tablets for reading practice, and take-home book packs. We visit each community on a rotating schedule."),
            ("sarah_miller", "How did you fund it?"),
            ("stephanie_wright", "Patchwork of grants — Dolly Parton Imagination Library, Appalachian Regional Commission, and a state innovation grant. I can share the grant applications if that would help. The total startup cost was about $85K."),
            ("sarah_miller", "Please do! And I love that you included Wi-Fi hotspots. Many of our families don't have reliable internet at home."),
            ("stephanie_wright", "Right?! We also set up 'literacy corners' in laundromats and doctor's offices — just a shelf of books with a QR code linking to read-aloud videos. Meet families where they are."),
        ]
    },
    {
        "users": ["joshua_king", "laura_navajo"],
        "messages": [
            ("joshua_king", "Laura, I've been following your Diné-English dual literacy work and I'm deeply inspired. We're trying to do something similar with Lakota language at Pine Ridge. The challenges feel enormous."),
            ("laura_navajo", "Joshua, hágoónee'! The challenges ARE enormous, but the rewards are immeasurable. When a child reads their first sentence in their ancestors' language, everything changes. Where are you in the process?"),
            ("joshua_king", "We have Lakota language classes but no formal literacy curriculum. Most of our elders who are fluent speakers don't have teaching credentials, which creates barriers."),
            ("laura_navajo", "We faced the same issue. We created a 'Language Keeper' certification that recognizes elders' expertise. They team-teach with credentialed teachers. The elders bring the language, the teachers bring the pedagogy. Together, magic happens."),
            ("joshua_king", "That's beautiful. I would love to visit your schools and see this in action. Could we arrange something?"),
            ("laura_navajo", "You and your team are always welcome on our land. We host a Language and Literacy summit every October. Come be part of it."),
        ]
    },
    {
        "users": ["linda_martinez", "michelle_carter"],
        "messages": [
            ("linda_martinez", "Michelle, I read about your newcomer literacy work in Anchorage. We have a large refugee community in Houston too. How do you handle students who are pre-literate in their home language?"),
            ("michelle_carter", "That's our biggest challenge. For pre-literate students, we start with oral language development and phonemic awareness in English — but we also partner with community organizations to provide native language literacy support outside school hours."),
            ("linda_martinez", "Do you find that native language literacy transfers to English reading?"),
            ("michelle_carter", "Absolutely — the research on cross-linguistic transfer is clear. Students who develop literacy in their home language acquire English literacy faster. We just need to give them that foundation."),
        ]
    },
    {
        "users": ["elizabeth_white", "rachel_green"],
        "messages": [
            ("elizabeth_white", "Rachel! Your work on orthographic mapping is fascinating. I'm revising our K-5 curriculum framework and want to make sure the phonics sequence is evidence-based. Can we collaborate?"),
            ("rachel_green", "Elizabeth, I would LOVE that! I've been studying the research on sound-spelling correspondences and I think most published curricula get the sequence slightly wrong. Would you be open to a working session?"),
            ("elizabeth_white", "Absolutely. I was thinking of hosting a virtual curriculum design sprint — bring together practitioners and researchers for a week of intensive work. Would you be interested?"),
            ("rachel_green", "Count me in! I'll bring the linguistic analysis, you bring the curricular vision. This could be something really special."),
        ]
    },
]


class Command(BaseCommand):
    help = "Seed rich mock data with 30+ districts, 30+ users, and conversations"

    def add_arguments(self, parser):
        parser.add_argument("--clear", action="store_true", help="Clear existing data first")

    def handle(self, *args, **options):
        if options["clear"]:
            self.stdout.write("Clearing existing data...")
            Message.objects.all().delete()
            Conversation.objects.all().delete()
            MemberProblemStatement.objects.all().delete()
            MemberProfile.objects.all().delete()
            User.objects.all().delete()
            ProblemStatement.objects.all().delete()
            District.objects.all().delete()

        # 1. Seed districts (existing + new)
        self.stdout.write("Seeding districts...")
        from districts.management.commands.ingest_districts import SAMPLE_DISTRICTS
        all_districts = SAMPLE_DISTRICTS + EXTRA_DISTRICTS
        for data in all_districts:
            District.objects.update_or_create(nces_id=data["nces_id"], defaults=data)
        self.stdout.write(f"  Districts: {District.objects.count()}")

        # 2. Seed problem statements
        self.stdout.write("Seeding problem statements...")
        from districts.management.commands.seed_data import PROBLEM_STATEMENTS
        ps_objects = []
        for ps_data in PROBLEM_STATEMENTS:
            obj, _ = ProblemStatement.objects.get_or_create(title=ps_data["title"], defaults=ps_data)
            ps_objects.append(obj)
        self.stdout.write(f"  Problem Statements: {ProblemStatement.objects.count()}")

        # 3. Seed original users
        self.stdout.write("Seeding original test users...")
        from districts.management.commands.seed_data import TEST_USERS
        for user_data in TEST_USERS:
            ud = dict(user_data)
            avatar = SEED_AVATARS.get(ud["username"])
            if avatar:
                ud["avatar_url"] = avatar
            self._create_user(ud, ps_objects)

        # 4. Seed extra users
        self.stdout.write("Seeding additional users...")
        for u in EXTRA_USERS:
            user_data = {
                "username": u["username"],
                "email": f"{u['username']}@example.com",
                "first_name": u["first_name"],
                "last_name": u["last_name"],
                "role_title": u["role_title"],
                "bio": u["bio"],
                "years_in_education": u["years"],
                "district_name": u["district"],
                "problem_ids": u["problems"],
                "avatar_url": u.get("avatar_url", ""),
            }
            self._create_user(user_data, ps_objects)
        self.stdout.write(f"  Users: {User.objects.count()}")

        # 5. Seed conversations
        self.stdout.write("Seeding conversations...")
        now = timezone.now()
        for i, conv_data in enumerate(SAMPLE_CONVERSATIONS):
            users = [User.objects.filter(username=uname).first() for uname in conv_data["users"]]
            if not all(users):
                continue

            conv = Conversation.objects.create()
            for u in users:
                conv.participants.add(u)

            base_time = now - timedelta(days=random.randint(1, 30), hours=random.randint(0, 12))
            for j, (sender_username, content) in enumerate(conv_data["messages"]):
                sender = User.objects.get(username=sender_username)
                msg_time = base_time + timedelta(minutes=j * random.randint(5, 120))
                Message.objects.create(
                    conversation=conv,
                    sender=sender,
                    content=content,
                    timestamp=msg_time,
                    is_read=True,
                )
            conv.updated_at = base_time + timedelta(minutes=len(conv_data["messages"]) * 60)
            conv.save()

        self.stdout.write(f"  Conversations: {Conversation.objects.count()}")
        self.stdout.write(f"  Messages: {Message.objects.count()}")

        # Reset all passwords
        self.stdout.write("Setting all passwords to testpass123...")
        for user in User.objects.all():
            user.set_password("testpass123")
            user.save()

        self.stdout.write(self.style.SUCCESS("\nRich seeding complete!"))
        self.stdout.write(f"  Districts: {District.objects.count()}")
        self.stdout.write(f"  Problem Statements: {ProblemStatement.objects.count()}")
        self.stdout.write(f"  Users: {User.objects.count()}")
        self.stdout.write(f"  Conversations: {Conversation.objects.count()}")
        self.stdout.write(f"  Messages: {Message.objects.count()}")

    def _create_user(self, user_data, ps_objects):
        if User.objects.filter(username=user_data["username"]).exists():
            self.stdout.write(f"  Skipping {user_data['username']} (exists)")
            return

        user = User.objects.create_user(
            username=user_data["username"],
            email=user_data.get("email", f"{user_data['username']}@example.com"),
            password="testpass123",
            first_name=user_data["first_name"],
            last_name=user_data["last_name"],
        )
        if user_data.get("is_staff"):
            user.is_staff = True
            user.is_superuser = user_data.get("is_superuser", False)
            user.save()

        Token.objects.get_or_create(user=user)

        district = None
        if user_data.get("district_name"):
            district = District.objects.filter(name=user_data["district_name"]).first()

        profile = MemberProfile.objects.create(
            user=user,
            district=district,
            role_title=user_data["role_title"],
            bio=user_data.get("bio", ""),
            years_in_education=user_data.get("years_in_education", 0),
        )

        avatar_url = user_data.get("avatar_url", "")
        if avatar_url:
            profile.avatar_url = avatar_url
            profile.save()

        for ps_id in user_data.get("problem_ids", []):
            if ps_id <= len(ps_objects):
                MemberProblemStatement.objects.create(
                    member=profile,
                    problem_statement=ps_objects[ps_id - 1],
                    priority=user_data["problem_ids"].index(ps_id) + 1,
                )

        self.stdout.write(f"  Created: {user.username}")
