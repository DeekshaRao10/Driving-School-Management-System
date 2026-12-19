import { addDays, format, subDays } from 'date-fns';
import { DEFAULT_SETTINGS } from '../services/constants';
import { computeLlDates } from '../services/rules';
import signStop from '../assets/sign-stop.svg';
import signNoEntry from '../assets/sign-no-entry.svg';
import signSchoolAhead from '../assets/sign-school-ahead.svg';
import signUTurn from '../assets/sign-u-turn-prohibited.svg';
import signSpeedLimit from '../assets/sign-speed-limit.svg';
import signOneWay from '../assets/sign-one-way.svg';
import signHorn from '../assets/sign-horn-prohibited.svg';
import signRoundabout from '../assets/sign-roundabout.svg';

const STORAGE_KEY = 'firstgear_mock_db_v2';

function iso(d) {
  return format(d, 'yyyy-MM-dd');
}

function buildSeedData() {
  const now = new Date();
  const today = iso(now);
  const tomorrow = iso(addDays(now, 1));
  const yesterday = iso(subDays(now, 1));
  const prevMonth = format(subDays(now, 30), 'yyyy-MM');
  const currMonth = format(now, 'yyyy-MM');

  const courses = [
    { id: 1, name: 'Two-Wheeler', fee: 350000, total_lessons: 10, lesson_duration: 30, vehicle_type: 'scooter', inclusions: ['Scooter provided', 'Road signs theory', 'Balance & braking drills', 'Helmet & safety gear'] },
    { id: 2, name: 'Car Learner', fee: 750000, total_lessons: 20, lesson_duration: 45, vehicle_type: 'car', inclusions: ['Doorstep pickup', 'Dual-control car', '4 simulator sessions', 'Highway & hill-start drills'] },
    { id: 3, name: 'Car + Licence', fee: 1050000, total_lessons: 20, lesson_duration: 45, vehicle_type: 'car', inclusions: ['Doorstep pickup', 'Dual-control car', '4 simulator sessions', 'LL & DL paperwork + RTO test car'] },
    { id: 4, name: 'Refresher', fee: 70000, total_lessons: 1, lesson_duration: 60, vehicle_type: 'car', inclusions: ['60-min focused session', 'Traffic & parking confidence', 'Flexible slot', 'Existing DL holders'] },
  ];

  const users = [
    { id: 1, full_name: 'Neha Deshpande', email: 'admin@firstgear.in', phone: '9822011223', password_hash: 'admin123', role: 'admin', is_active: true, created_at: `${iso(subDays(now, 180))}T09:00:00Z` },
    { id: 2, full_name: 'Rajesh Shinde', email: 'instructor@firstgear.in', phone: '9822022334', password_hash: 'instructor123', role: 'instructor', is_active: true, created_at: `${iso(subDays(now, 150))}T09:00:00Z` },
    { id: 3, full_name: 'Priya Deshmukh', email: 'priya@firstgear.in', phone: '9822033445', password_hash: 'instructor123', role: 'instructor', is_active: true, created_at: `${iso(subDays(now, 140))}T09:00:00Z` },
    { id: 4, full_name: 'Omkar Bhosale', email: 'newinstructor@firstgear.in', phone: '9822099887', password_hash: 'instructor123', role: 'instructor', is_active: true, created_at: `${iso(subDays(now, 1))}T11:30:00Z` },
    { id: 5, full_name: 'Aarav Kulkarni', email: 'student@firstgear.in', phone: '9823012345', password_hash: 'student123', role: 'student', is_active: true, created_at: `${iso(subDays(now, 25))}T10:15:00Z` },
    { id: 6, full_name: 'Riya Chavan', email: 'newstudent@firstgear.in', phone: '9823098765', password_hash: 'student123', role: 'student', is_active: true, created_at: `${iso(now)}T08:00:00Z` },
  ];

  const instructors = [
    { id: 1, user_id: 2, name: 'Rajesh Shinde', email: 'instructor@firstgear.in', phone: '9822022334', gender: 'male', shift: 'morning', hourly_rate: 25000, vehicle_types: ['car', 'scooter'], status: 'available', approval_status: 'approved', licence_number: 'MH1220140045121', experience_years: 9, address: 'Kothrud, Pune', approved_by: 1, approved_at: iso(subDays(now, 150)) },
    { id: 2, user_id: 3, name: 'Priya Deshmukh', email: 'priya@firstgear.in', phone: '9822033445', gender: 'female', shift: 'morning', hourly_rate: 27500, vehicle_types: ['car', 'scooter'], status: 'available', approval_status: 'approved', licence_number: 'MH1220160089112', experience_years: 7, address: 'Deccan Gymkhana, Pune', approved_by: 1, approved_at: iso(subDays(now, 140)) },
    { id: 3, user_id: null, name: 'Vikram Patil', email: 'vikram@firstgear.in', phone: '9822044556', gender: 'male', shift: 'morning', hourly_rate: 25000, vehicle_types: ['car'], status: 'available', approval_status: 'approved', licence_number: 'MH1220150023441', experience_years: 8, address: 'Karve Nagar, Pune', approved_by: 1, approved_at: iso(subDays(now, 130)) },
    { id: 4, user_id: null, name: 'Sneha Kulkarni', email: 'sneha@firstgear.in', phone: '9822055667', gender: 'female', shift: 'evening', hourly_rate: 26000, vehicle_types: ['car', 'scooter'], status: 'available', approval_status: 'approved', licence_number: 'MH1220180011223', experience_years: 6, address: 'Baner, Pune', approved_by: 1, approved_at: iso(subDays(now, 120)) },
    { id: 5, user_id: null, name: 'Sanjay Pawar', email: 'sanjay@firstgear.in', phone: '9822066778', gender: 'male', shift: 'morning', hourly_rate: 25000, vehicle_types: ['car'], status: 'available', approval_status: 'approved', licence_number: 'MH1220120077889', experience_years: 11, address: 'Aundh, Pune', approved_by: 1, approved_at: iso(subDays(now, 120)) },
    { id: 6, user_id: null, name: 'Kavita Joshi', email: 'kavita@firstgear.in', phone: '9822077889', gender: 'female', shift: 'morning', hourly_rate: 25000, vehicle_types: ['scooter', 'car'], status: 'available', approval_status: 'approved', licence_number: 'MH1220190055443', experience_years: 5, address: 'Viman Nagar, Pune', approved_by: 1, approved_at: iso(subDays(now, 100)) },
    { id: 7, user_id: null, name: 'Amitabh More', email: 'amitabh@firstgear.in', phone: '9822088990', gender: 'male', shift: 'evening', hourly_rate: 25000, vehicle_types: ['car'], status: 'available', approval_status: 'approved', licence_number: 'MH1220170033221', experience_years: 7, address: 'Kalyani Nagar, Pune', approved_by: 1, approved_at: iso(subDays(now, 90)) },
    { id: 8, user_id: null, name: 'Meera Patwardhan', email: 'meera@firstgear.in', phone: '9822099001', gender: 'female', shift: 'evening', hourly_rate: 27000, vehicle_types: ['car', 'scooter'], status: 'available', approval_status: 'approved', licence_number: 'MH1220160099114', experience_years: 8, address: 'Wakad, Pune', approved_by: 1, approved_at: iso(subDays(now, 85)) },
    { id: 9, user_id: null, name: 'Rohit Gaikwad', email: 'rohit@firstgear.in', phone: '9822012121', gender: 'male', shift: 'evening', hourly_rate: 25000, vehicle_types: ['car', 'scooter'], status: 'available', approval_status: 'approved', licence_number: 'MH1220190066554', experience_years: 5, address: 'Hadapsar, Pune', approved_by: 1, approved_at: iso(subDays(now, 70)) },
    { id: 10, user_id: null, name: 'Nikhil Jadhav', email: 'nikhil@firstgear.in', phone: '9822034343', gender: 'male', shift: 'evening', hourly_rate: 25000, vehicle_types: ['car'], status: 'available', approval_status: 'approved', licence_number: 'MH1220200012345', experience_years: 4, address: 'Sinhagad Road, Pune', approved_by: 1, approved_at: iso(subDays(now, 60)) },
    { id: 11, user_id: 4, name: 'Omkar Bhosale', email: 'newinstructor@firstgear.in', phone: '9822099887', gender: 'male', shift: 'morning', hourly_rate: 25000, vehicle_types: ['car', 'scooter'], status: 'available', approval_status: 'pending', licence_number: 'MH1220210078901', experience_years: 4, address: 'Pashan, Pune', approved_by: null, approved_at: null },
  ];

  const instructor_leaves = [
    { id: 1, instructor_id: 3, start_date: today, end_date: today, reason: 'Fever / Sick leave', status: 'approved', created_at: `${today}T06:05:00Z` },
  ];

  const vehicles = [
    { id: 1, vehicle_number: 'MH12 AB 1234', vehicle_type: 'car', model: 'Maruti Swift (Dual)', fuel_type: 'petrol', odometer_km: 34200, purchase_date: '2023-03-10', status: 'available' },
    { id: 2, vehicle_number: 'MH12 BC 2345', vehicle_type: 'car', model: 'Hyundai i20 (Dual)', fuel_type: 'petrol', odometer_km: 28450, purchase_date: '2023-06-18', status: 'available' },
    { id: 3, vehicle_number: 'MH12 CD 3456', vehicle_type: 'car', model: 'Tata Tiago (Dual)', fuel_type: 'cng', odometer_km: 41200, purchase_date: '2022-11-05', status: 'available' },
    { id: 4, vehicle_number: 'MH12 DE 4567', vehicle_type: 'car', model: 'Maruti WagonR (Dual)', fuel_type: 'cng', odometer_km: 39100, purchase_date: '2023-01-22', status: 'available' },
    { id: 5, vehicle_number: 'MH12 EF 5678', vehicle_type: 'car', model: 'Maruti Dzire (Dual)', fuel_type: 'petrol', odometer_km: 25600, purchase_date: '2024-02-14', status: 'available' },
    { id: 6, vehicle_number: 'MH12 FG 6789', vehicle_type: 'car', model: 'Hyundai Grand i10 (Dual)', fuel_type: 'petrol', odometer_km: 31800, purchase_date: '2023-09-01', status: 'available' },
    { id: 7, vehicle_number: 'MH12 GH 7007', vehicle_type: 'car', model: 'Maruti Swift #7 (Dual)', fuel_type: 'petrol', odometer_km: 46800, purchase_date: '2022-04-12', status: 'breakdown' },
    { id: 8, vehicle_number: 'MH12 HJ 8008', vehicle_type: 'car', model: 'Tata Altroz (Dual)', fuel_type: 'diesel', odometer_km: 52300, purchase_date: '2022-01-19', status: 'maintenance' },
    { id: 9, vehicle_number: 'MH12 JK 9012', vehicle_type: 'car', model: 'Maruti Baleno (Dual)', fuel_type: 'petrol', odometer_km: 19400, purchase_date: '2024-05-08', status: 'available' },
    { id: 10, vehicle_number: 'MH12 KL 1023', vehicle_type: 'car', model: 'Toyota Glanza (Dual)', fuel_type: 'petrol', odometer_km: 17200, purchase_date: '2024-07-11', status: 'available' },
    { id: 11, vehicle_number: 'MH12 LM 1134', vehicle_type: 'car', model: 'Maruti Celerio (Dual)', fuel_type: 'cng', odometer_km: 29900, purchase_date: '2023-10-03', status: 'available' },
    { id: 12, vehicle_number: 'MH12 MN 1245', vehicle_type: 'car', model: 'Hyundai Exter (Dual)', fuel_type: 'petrol', odometer_km: 14100, purchase_date: '2025-01-15', status: 'available' },
    { id: 13, vehicle_number: 'MH12 SC 0101', vehicle_type: 'scooter', model: 'Honda Activa 6G', fuel_type: 'petrol', odometer_km: 12800, purchase_date: '2024-02-01', status: 'available' },
    { id: 14, vehicle_number: 'MH12 SC 0202', vehicle_type: 'scooter', model: 'TVS Jupiter 125', fuel_type: 'petrol', odometer_km: 11200, purchase_date: '2024-03-14', status: 'available' },
    { id: 15, vehicle_number: 'MH12 SC 0303', vehicle_type: 'scooter', model: 'Suzuki Access 125', fuel_type: 'petrol', odometer_km: 14500, purchase_date: '2023-12-10', status: 'available' },
    { id: 16, vehicle_number: 'MH12 SC 0404', vehicle_type: 'scooter', model: 'Honda Activa 6G #2', fuel_type: 'petrol', odometer_km: 9800, purchase_date: '2024-06-20', status: 'available' },
    { id: 17, vehicle_number: 'MH12 SC 0505', vehicle_type: 'scooter', model: 'TVS iQube Electric', fuel_type: 'electric', odometer_km: 6400, purchase_date: '2025-02-11', status: 'available' },
    { id: 18, vehicle_number: 'MH12 SC 0606', vehicle_type: 'scooter', model: 'Suzuki Access #2', fuel_type: 'petrol', odometer_km: 15900, purchase_date: '2023-08-05', status: 'available' },
  ];

  const vehicle_documents = [
    ...vehicles.flatMap((v, idx) => [
      {
        id: idx * 3 + 1,
        vehicle_id: v.id,
        doc_type: 'insurance',
        number: `INS-MH12-${202600 + v.id}`,
        expiry_date: v.id === 13 ? iso(addDays(now, 5)) : iso(addDays(now, 120 + idx * 5)),
        file_url: '',
      },
      {
        id: idx * 3 + 2,
        vehicle_id: v.id,
        doc_type: 'puc',
        number: `PUC-${9900 + v.id}`,
        expiry_date: v.id === 3 ? iso(addDays(now, 11)) : iso(addDays(now, 80 + idx * 3)),
        file_url: '',
      },
      {
        id: idx * 3 + 3,
        vehicle_id: v.id,
        doc_type: 'rc',
        number: v.vehicle_number,
        expiry_date: '2038-05-01',
        file_url: '',
      },
    ]),
  ];

  const vehicle_services = [
    { id: 1, vehicle_id: 1, service_date: iso(subDays(now, 45)), description: 'Routine 30k km oil & dual-brake check', cost: 420000, next_due_date: iso(addDays(now, 45)), next_due_km: 40000 },
    { id: 2, vehicle_id: 8, service_date: iso(subDays(now, 120)), description: 'Clutch plate & suspension inspection', cost: 780000, next_due_date: iso(subDays(now, 2)), next_due_km: 52000 },
    { id: 3, vehicle_id: 7, service_date: iso(subDays(now, 60)), description: 'Battery & starter servicing', cost: 350000, next_due_date: iso(addDays(now, 30)), next_due_km: 50000 },
  ];

  const fuel_logs = [
    { id: 1, vehicle_id: 1, date: iso(subDays(now, 3)), litres: 24.5, cost: 257250, odometer_km: 34050, logged_by: 'Rajesh Shinde' },
    { id: 2, vehicle_id: 2, date: iso(subDays(now, 2)), litres: 20.0, cost: 210000, odometer_km: 28310, logged_by: 'Priya Deshmukh' },
    { id: 3, vehicle_id: 3, date: iso(subDays(now, 4)), litres: 12.0, cost: 102000, odometer_km: 41000, logged_by: 'Sanjay Pawar' },
    { id: 4, vehicle_id: 13, date: iso(subDays(now, 5)), litres: 4.5, cost: 47250, odometer_km: 12720, logged_by: 'Kavita Joshi' },
  ];

  const puneAreas = [
    'Kothrud, Pune', 'Deccan Gymkhana, Pune', 'Baner, Pune', 'Aundh, Pune',
    'Viman Nagar, Pune', 'Kalyani Nagar, Pune', 'Wakad, Pune', 'Karve Nagar, Pune',
    'Shivajinagar, Pune', 'Hadapsar, Pune', 'Sinhagad Road, Pune', 'Pashan, Pune',
  ];

  const learnerNames = [
    'Aarav Kulkarni', 'Ananya Joshi', 'Siddharth Gokhale', 'Pranjal Deshpande',
    'Rohan Shirke', 'Tanvi Bhosale', 'Kunal Phadke', 'Aditi Patwardhan',
    'Omkar Sawant', 'Shruti Kale', 'Vedant Marathe', 'Nandini Gokhale',
    'Pranav Sathe', 'Ishita Kulkarni', 'Harshad Chavan', 'Sonal Mane',
    'Yashwant Ranade', 'Madhura Apte', 'Tejasvi Limaye', 'Gaurav Oak',
    'Pallavi Tilak', 'Chinmay Bapat', 'Sayali Karve', 'Atharva Paranjpe',
    'Mrunal Gadgil', 'Saurabh Nene', 'Rutuja Tambe', 'Nikhil Bendre',
    'Kalyani Puranik', 'Vikrant Kadam', 'Devika Sahasrabuddhe', 'Shubham Bhave',
    'Aparna Chitale', 'Pratiksha Gogate', 'Tushar Kelkar', 'Vaishnavi Moghe',
    'Mihir Ketkar', 'Neha Vaidya', 'Sanket Dixit', 'Swara Khare',
  ];

  const learners = learnerNames.map((name, idx) => {
    const id = idx + 1;
    const courseId = id === 1 ? 3 : [1, 2, 3, 2, 3, 1, 2, 3, 4, 2][idx % 10];
    const isFemale = [1, 3, 5, 7, 9, 11, 13, 15, 17, 18, 20, 22, 24, 26, 28, 30, 32, 33, 35, 37, 39].includes(idx);
    return {
      id,
      user_id: id === 1 ? 5 : null,
      name,
      email: id === 1 ? 'student@firstgear.in' : `${name.toLowerCase().replace(/\s+/g, '.')}@gmail.com`,
      phone: `98${String(23000000 + id * 13579).slice(0, 8)}`,
      address: puneAreas[idx % puneAreas.length],
      course_id: courseId,
      status: idx >= 36 ? 'completed' : 'active',
      created_at: `${iso(subDays(now, 45 - (idx % 35)))}T10:00:00Z`,
      date_of_birth: `${1996 + (idx % 10)}-${String((idx % 12) + 1).padStart(2, '0')}-15`,
      gender: isFemale ? 'female' : 'male',
      guardian_name: `Parent of ${name.split(' ')[0]}`,
      guardian_phone: `98${String(22100000 + id * 12345).slice(0, 8)}`,
      pickup_required: courseId !== 1,
      pickup_address: puneAreas[idx % puneAreas.length],
      preferred_time: idx % 2 === 0 ? '07:00' : '17:00',
      prefers_woman_instructor: isFemale && idx % 3 === 0,
      has_learner_licence: idx < 28,
      enquiry_id: idx < 5 ? idx + 10 : null,
      enrollment_signed_at: `${iso(subDays(now, 40 - (idx % 30)))}T10:30:00Z`,
      share_token: id === 1 ? 'fg-aarav-2026' : `fg-${id}-2026`,
    };
  });

  // Licences for all 40 learners
  const stages = ['enrolled', 'docs_collected', 'll_applied', 'll_issued', 'dl_eligible', 'test_booked', 'passed', 'failed'];
  const licences = learners.map((l, idx) => {
    let stage = stages[idx % stages.length];
    if (l.id === 1) stage = 'dl_eligible';
    if (l.status === 'completed') stage = 'passed';

    let ll_issue_date = null;
    if (['ll_issued', 'dl_eligible', 'test_booked', 'passed', 'failed'].includes(stage)) {
      if (l.id === 1) {
        ll_issue_date = iso(subDays(now, 45));
      } else if (l.id === 4) {
        // Expiring in 6 days! (180 - 6 = 174 days ago)
        ll_issue_date = iso(subDays(now, 174));
      } else if (l.id === 12) {
        // Expiring in 12 days!
        ll_issue_date = iso(subDays(now, 168));
      } else if (l.id === 20) {
        // Already expired LL
        ll_issue_date = iso(subDays(now, 195));
      } else if (stage === 'll_issued') {
        ll_issue_date = iso(subDays(now, 12)); // Not yet 30 days!
      } else {
        ll_issue_date = iso(subDays(now, 50 + (idx % 40)));
      }
    }
    const dates = ll_issue_date ? computeLlDates(ll_issue_date) : { dl_eligible_from: null, ll_expiry_date: null };
    return {
      learner_id: l.id,
      stage,
      ll_number: ll_issue_date ? `MH12LL2026${String(1000 + l.id)}` : '',
      ll_issue_date,
      ll_expiry_date: dates.ll_expiry_date,
      dl_eligible_from: dates.dl_eligible_from,
      dl_number: stage === 'passed' ? `MH12DL2026${String(5000 + l.id)}` : '',
    };
  });

  // 10 learners with LL/DL tests next week
  const rto_tests = [
    ...Array.from({ length: 10 }).map((_, i) => ({
      id: i + 1,
      learner_id: i + 2,
      test_type: i % 2 === 0 ? 'll' : 'dl',
      test_date: iso(addDays(now, 2 + (i % 5))),
      rto_office: 'Sangamwadi RTO, Pune',
      vehicle_id: i % 2 === 0 ? null : ((i % 5) + 1),
      result: 'pending',
      attempt_no: 1,
    })),
    {
      id: 11,
      learner_id: 37,
      test_type: 'dl',
      test_date: iso(subDays(now, 6)),
      rto_office: 'Sangamwadi RTO, Pune',
      vehicle_id: 1,
      result: 'passed',
      attempt_no: 1,
    },
    {
      id: 12,
      learner_id: 8,
      test_type: 'dl',
      test_date: iso(subDays(now, 10)),
      rto_office: 'Alandi Road RTO, Pune',
      vehicle_id: 2,
      result: 'failed',
      attempt_no: 1,
    },
  ];

  // Enquiries (15 across contract statuses: new, contacted, follow_up, converted, closed)
  const enquirySeed = [
    { name: 'Karan Malhotra', phone: '9823411101', source: 'call', vehicle_interest: 'car', course_id: 3, course_interest: 'Car + Licence', status: 'new', pickup_location: 'Baner', follow_up_date: today },
    { name: 'Megha Nair', phone: '9823411102', source: 'whatsapp', vehicle_interest: 'scooter', course_id: 1, course_interest: 'Two-Wheeler', status: 'new', pickup_location: 'Kothrud', follow_up_date: today },
    { name: 'Suresh Tiwari', phone: '9823411103', source: 'walk_in', vehicle_interest: 'car', course_id: 2, course_interest: 'Car Learner', status: 'follow_up', pickup_location: 'Shivajinagar', follow_up_date: today },
    { name: 'Pooja Bhandari', phone: '9823411104', source: 'call', vehicle_interest: 'car', course_id: 3, course_interest: 'Car + Licence', status: 'follow_up', pickup_location: 'Viman Nagar', follow_up_date: tomorrow },
    { name: 'Rishabh Verma', phone: '9823411105', source: 'whatsapp', vehicle_interest: 'car', course_id: 4, course_interest: 'Refresher', status: 'contacted', pickup_location: 'Aundh', follow_up_date: tomorrow },
    { name: 'Nidhi Kulkarni', phone: '9823411106', source: 'call', vehicle_interest: 'scooter', course_id: 1, course_interest: 'Two-Wheeler', status: 'contacted', pickup_location: 'Deccan', follow_up_date: tomorrow },
    { name: 'Ajay Sharma', phone: '9823411107', source: 'walk_in', vehicle_interest: 'car', course_id: 2, course_interest: 'Car Learner', status: 'new', pickup_location: 'Wakad', follow_up_date: tomorrow },
    { name: 'Snehal More', phone: '9823411108', source: 'whatsapp', vehicle_interest: 'car', course_id: 3, course_interest: 'Car + Licence', status: 'follow_up', pickup_location: 'Karve Nagar', follow_up_date: iso(addDays(now, 2)) },
    { name: 'Varun Dixit', phone: '9823411109', source: 'call', vehicle_interest: 'car', course_id: 2, course_interest: 'Car Learner', status: 'closed', pickup_location: 'Hadapsar', follow_up_date: yesterday },
    { name: 'Kaveri Deshmukh', phone: '9823411110', source: 'walk_in', vehicle_interest: 'car', course_id: 3, course_interest: 'Car + Licence', status: 'converted', pickup_location: 'Kothrud', follow_up_date: yesterday },
    { name: 'Tejas Bhosale', phone: '9823411111', source: 'call', vehicle_interest: 'car', course_id: 2, course_interest: 'Car Learner', status: 'converted', pickup_location: 'Deccan', follow_up_date: yesterday },
    { name: 'Rhea Joshi', phone: '9823411112', source: 'whatsapp', vehicle_interest: 'scooter', course_id: 1, course_interest: 'Two-Wheeler', status: 'converted', pickup_location: 'Baner', follow_up_date: yesterday },
    { name: 'Manish Gupta', phone: '9823411113', source: 'call', vehicle_interest: 'car', course_id: 3, course_interest: 'Car + Licence', status: 'converted', pickup_location: 'Aundh', follow_up_date: yesterday },
    { name: 'Pallavi Sawant', phone: '9823411114', source: 'walk_in', vehicle_interest: 'car', course_id: 2, course_interest: 'Car Learner', status: 'converted', pickup_location: 'Wakad', follow_up_date: yesterday },
    { name: 'Deepak Rane', phone: '9823411115', source: 'whatsapp', vehicle_interest: 'car', course_id: 4, course_interest: 'Refresher', status: 'closed', pickup_location: 'Pashan', follow_up_date: yesterday },
  ];
  const enquiries = enquirySeed.map((e, i) => ({
    id: i + 1,
    ...e,
    email: `${e.name.toLowerCase().replace(/\s+/g, '.')}@gmail.com`,
    has_learner_licence: i % 3 === 0,
    preferred_time: i % 2 === 0 ? '07:00' : '17:30',
    message: 'Requested Pune doorstep pickup details.',
    notes: 'Requested Pune doorstep pickup details.',
    created_at: `${iso(subDays(now, 14 - (i % 10)))}T11:00:00Z`,
  }));

  // Lessons (~120 lessons: past 14 days, today, next 7 days)
  const lessons = [];
  let lessonSeq = 1;

  // 1) Aarav Kulkarni (learner 1): 11 completed + 1 late cancel = 12 used of 20, plus 1 today with Vikram Patil (on leave!)
  for (let i = 0; i < 11; i++) {
    lessons.push({
      id: lessonSeq++,
      learner_id: 1,
      instructor_id: i < 9 ? 1 : 3,
      vehicle_id: 1,
      lesson_date: iso(subDays(now, 14 - i)),
      start_time: '07:00',
      end_time: '07:45',
      status: 'completed',
      lesson_type: 'regular',
      is_late_cancel: false,
      pickup_address: 'Kothrud, Pune',
      notes: i === 10 ? 'Practiced slope start & reverse' : 'Good progress',
    });
  }
  // 1 late cancel for Aarav -> counts toward 12/20
  lessons.push({
    id: lessonSeq++,
    learner_id: 1,
    instructor_id: 3,
    vehicle_id: 1,
    lesson_date: iso(subDays(now, 2)),
    start_time: '07:00',
    end_time: '07:45',
    status: 'cancelled',
    lesson_type: 'regular',
    is_late_cancel: true,
    pickup_address: 'Kothrud, Pune',
    notes: 'Cancelled 1 hour before start (counts)',
    cancelled_at: `${iso(subDays(now, 2))}T06:00:00Z`,
    cancelled_by: 'student',
  });
  // Today's lesson for Aarav with Vikram Patil (on leave today)
  lessons.push({
    id: lessonSeq++,
    learner_id: 1,
    instructor_id: 3,
    vehicle_id: 1,
    lesson_date: today,
    start_time: '07:00',
    end_time: '07:45',
    status: 'scheduled',
    lesson_type: 'regular',
    is_late_cancel: false,
    pickup_address: 'Kothrud, Pune',
    notes: 'Hill start + reverse parking focus',
  });

  // 2) Today's lessons on Car #7 (broken down!) so admin can reassign
  lessons.push({
    id: lessonSeq++,
    learner_id: 2,
    instructor_id: 2,
    vehicle_id: 7,
    lesson_date: today,
    start_time: '08:00',
    end_time: '08:45',
    status: 'scheduled',
    lesson_type: 'regular',
    is_late_cancel: false,
    pickup_address: 'Deccan Gymkhana, Pune',
    notes: 'City traffic practice',
  });
  lessons.push({
    id: lessonSeq++,
    learner_id: 5,
    instructor_id: 1,
    vehicle_id: 7,
    lesson_date: today,
    start_time: '09:00',
    end_time: '09:45',
    status: 'scheduled',
    lesson_type: 'regular',
    is_late_cancel: false,
    pickup_address: 'Kothrud, Pune',
    notes: 'Parallel parking',
  });

  // 3) 2 Trial lessons tomorrow
  lessons.push({
    id: lessonSeq++,
    learner_id: 3,
    instructor_id: 2,
    vehicle_id: 2,
    lesson_date: tomorrow,
    start_time: '10:00',
    end_time: '10:45',
    status: 'scheduled',
    lesson_type: 'trial',
    is_late_cancel: false,
    pickup_address: 'Aundh, Pune',
    notes: 'Trial session for Rishabh / Ananya slot',
  });
  lessons.push({
    id: lessonSeq++,
    learner_id: 6,
    instructor_id: 6,
    vehicle_id: 13,
    lesson_date: tomorrow,
    start_time: '11:00',
    end_time: '11:30',
    status: 'scheduled',
    lesson_type: 'trial',
    is_late_cancel: false,
    pickup_address: 'Deccan, Pune',
    notes: 'Scooter trial lesson',
  });

  // 4) Fine-matching past lesson (yesterday 16:00-16:45 on vehicle 2, instructor 4, learner 4)
  const fineLessonId = lessonSeq++;
  lessons.push({
    id: fineLessonId,
    learner_id: 4,
    instructor_id: 4,
    vehicle_id: 2,
    lesson_date: yesterday,
    start_time: '16:00',
    end_time: '16:45',
    status: 'completed',
    lesson_type: 'regular',
    is_late_cancel: false,
    pickup_address: 'Baner, Pune',
    notes: 'Balewadi High Street traffic drill',
  });

  // 5) Fill up to ~120 realistic lessons across last 14 days + today + next 5 days
  const morningSlots = ['06:30', '07:30', '08:30', '09:30', '10:30', '11:30'];
  const eveningSlots = ['14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
  for (let dayOffset = -13; dayOffset <= 5; dayOffset++) {
    const dStr = iso(dayOffset < 0 ? subDays(now, -dayOffset) : addDays(now, dayOffset));
    const countPerDay = dayOffset === 0 ? 6 : 5;
    for (let k = 0; k < countPerDay; k++) {
      const learnerId = ((Math.abs(dayOffset) * 5 + k) % 35) + 2;
      const instId = ((k + Math.abs(dayOffset)) % 9) + 1;
      if (instId === 3 && dayOffset === 0) continue; // Vikram on leave
      const inst = instructors.find((x) => x.id === instId);
      const isScooter = instId === 6 && k % 2 === 0;
      const vehId = isScooter ? 14 + (k % 4) : ((instId + k) % 6) + 1;
      const slotList = inst.shift === 'morning' ? morningSlots : eveningSlots;
      const startTime = slotList[(k + 1) % slotList.length];
      const mins = isScooter ? 30 : 45;
      const [hh, mm] = startTime.split(':').map(Number);
      const endTotal = hh * 60 + mm + mins;
      const endTime = `${String(Math.floor(endTotal / 60)).padStart(2, '0')}:${String(endTotal % 60).padStart(2, '0')}`;

      // Avoid clashing with already-added lessons for same day
      const clash = lessons.some(
        (ex) =>
          ex.lesson_date === dStr &&
          (ex.instructor_id === instId || ex.vehicle_id === vehId || ex.learner_id === learnerId) &&
          ex.start_time === startTime
      );
      if (clash) continue;

      const isPast = dayOffset < 0;
      lessons.push({
        id: lessonSeq++,
        learner_id: learnerId,
        instructor_id: instId,
        vehicle_id: vehId,
        lesson_date: dStr,
        start_time: startTime,
        end_time: endTime,
        status: isPast ? (k === 4 && dayOffset % 3 === 0 ? 'cancelled' : 'completed') : 'scheduled',
        lesson_type: 'regular',
        is_late_cancel: isPast && k === 4 && dayOffset % 3 === 0,
        pickup_address: puneAreas[learnerId % puneAreas.length],
        notes: isPast ? 'Completed smoothly' : 'Scheduled practice',
      });
    }
  }

  // Lesson Feedback: Aarav's last 2 lessons have rating <= 2 on Reverse parking and Hill start
  const aaravCompleted = lessons.filter((l) => l.learner_id === 1 && l.status === 'completed');
  const lesson_feedback = [
    {
      id: 1,
      lesson_id: aaravCompleted[aaravCompleted.length - 2]?.id || 10,
      learner_id: 1,
      instructor_id: 3,
      skills: [
        { skill: 'Steering', rating: 4 },
        { skill: 'Clutch', rating: 3 },
        { skill: 'Braking', rating: 4 },
        { skill: 'Reverse parking', rating: 2 },
        { skill: 'Hill start', rating: 2 },
      ],
      comment: 'Good road awareness; stalls on slope starts and needs mirror checks in reverse.',
      created_at: `${iso(subDays(now, 4))}T08:00:00Z`,
    },
    {
      id: 2,
      lesson_id: aaravCompleted[aaravCompleted.length - 1]?.id || 11,
      learner_id: 1,
      instructor_id: 3,
      skills: [
        { skill: 'Steering', rating: 4 },
        { skill: 'Gear change', rating: 4 },
        { skill: 'Lane discipline', rating: 3 },
        { skill: 'Reverse parking', rating: 2 },
        { skill: 'Hill start', rating: 1 },
      ],
      comment: 'Practice handbrake + clutch bite point on Law College hill.',
      created_at: `${iso(subDays(now, 3))}T08:00:00Z`,
    },
    {
      id: 3,
      lesson_id: fineLessonId,
      learner_id: 4,
      instructor_id: 4,
      skills: [
        { skill: 'Steering', rating: 4 },
        { skill: 'Traffic signs', rating: 5 },
        { skill: 'Roundabouts', rating: 4 },
      ],
      comment: 'Confident at University Circle roundabout.',
      created_at: `${yesterday}T17:00:00Z`,
    },
  ];

  // Learner documents (matching backend contract fields + older file_url=null record)
  const learner_documents = [
    { id: 1, learner_id: 1, document_type: 'id_proof', doc_type: 'id_proof', file_name: 'Aadhaar_Aarav.pdf', file_url: '/api/v1/learner-documents/1/file', status: 'verified', remarks: 'Verified with Aadhaar card', uploaded_at: `${iso(subDays(now, 24))}T11:00:00Z` },
    { id: 2, learner_id: 1, document_type: 'address_proof', doc_type: 'address_proof', file_name: 'ElectricityBill_Kothrud.pdf', file_url: '/api/v1/learner-documents/2/file', status: 'pending', remarks: '', uploaded_at: `${iso(subDays(now, 24))}T11:05:00Z` },
    { id: 3, learner_id: 1, document_type: 'learner_licence', doc_type: 'learner_licence', file_name: 'Legacy_LL_Metadata_Only.pdf', file_url: null, status: 'verified', remarks: 'Legacy metadata-only record', uploaded_at: `${iso(subDays(now, 20))}T15:00:00Z` },
  ];

  // Practice Tests (3 tests, 32 questions total)
  const roadSignsQuestions = [
    { id: 101, text: 'What does this octagonal red sign indicate?', image_url: signStop, options: ['Stop completely before the stop line', 'Slow down and honk', 'No parking zone', 'Give way to pedestrians only'], answer_index: 0 },
    { id: 102, text: 'Identify this mandatory traffic sign:', image_url: signNoEntry, options: ['One-way traffic ahead', 'No straight entry allowed', 'Pedestrian crossing', 'Speed limit ends'], answer_index: 1 },
    { id: 103, text: 'What does this triangular warning sign alert you to?', image_url: signSchoolAhead, options: ['Hospital ahead', 'School zone ahead — slow down', 'Playground closed', 'Pedestrian subway'], answer_index: 1 },
    { id: 104, text: 'This circular sign with a red slash means:', image_url: signUTurn, options: ['Right turn compulsory', 'U-turn prohibited', 'Dead end ahead', 'Overtaking allowed'], answer_index: 1 },
    { id: 105, text: 'What does the number 50 inside this red circle indicate?', image_url: signSpeedLimit, options: ['Minimum speed 50 km/h', 'Distance to Pune 50 km', 'Maximum speed limit 50 km/h', 'Load limit 50 tonnes'], answer_index: 2 },
    { id: 106, text: 'This blue rectangular sign means:', image_url: signOneWay, options: ['One-way street ahead', 'Compulsory left turn', 'Expressway exit', 'No vehicles allowed'], answer_index: 0 },
    { id: 107, text: 'When you see this sign near a hospital or court:', image_url: signHorn, options: ['Horn compulsory', 'Horn prohibited (Silent Zone)', 'Sound horn twice', 'Loudspeaker permitted'], answer_index: 1 },
    { id: 108, text: 'What does this blue circular sign indicate?', image_url: signRoundabout, options: ['Slippery road', 'U-turn compulsory', 'Roundabout ahead', 'Parking lot'], answer_index: 2 },
    { id: 109, text: 'A solid white line down the centre of a two-lane road means:', options: ['Overtake freely', 'Do not cross or overtake', 'Bus lane only', 'Parking allowed on both sides'], answer_index: 1 },
    { id: 110, text: 'Flashing amber traffic signal at an intersection means:', options: ['Stop and switch off engine', 'Proceed at high speed', 'Slow down and proceed with caution', 'Road is closed'], answer_index: 2 },
  ];

  const trafficRulesQuestions = [
    { id: 201, text: 'What is the minimum age to obtain a Learner Licence for a gearless scooter (50cc) with parental consent?', options: ['14 years', '16 years', '18 years', '21 years'], answer_index: 1 },
    { id: 202, text: 'How many days after obtaining a Learner Licence (LL) can you apply for a Permanent Driving Licence test?', options: ['7 days', '15 days', '30 days', '90 days'], answer_index: 2 },
    { id: 203, text: 'How long is a Learner Licence valid across India?', options: ['3 months', '6 months', '1 year', '5 years'], answer_index: 1 },
    { id: 204, text: 'When driving a vehicle with a Learner Licence, you must:', options: ['Drive only at night', 'Display a red "L" plate and be accompanied by a valid DL holder', 'Carry only a photocopy of Aadhaar', 'Never exceed 80 km/h on highways'], answer_index: 1 },
    { id: 205, text: 'Which side should you overtake another moving vehicle from?', options: ['Left side always', 'Right side', 'Either side depending on space', 'On a blind curve'], answer_index: 1 },
    { id: 206, text: 'Who has the right of way at an uncontrolled roundabout?', options: ['Vehicles entering from the left', 'Traffic already inside the roundabout from your right', 'Heavier vehicles', 'Two-wheelers'], answer_index: 1 },
    { id: 207, text: 'What is the permissible blood alcohol limit under Section 185 of the Motor Vehicles Act?', options: ['50 mg per 100 ml', '30 mg per 100 ml', '80 mg per 100 ml', '100 mg per 100 ml'], answer_index: 1 },
    { id: 208, text: 'When an ambulance with a flashing beacon approaches from behind, you should:', options: ['Maintain your lane', 'Pull over to the left and give clear passage', 'Speed up ahead of it', 'Flash hazard lights and stop in the middle'], answer_index: 1 },
    { id: 209, text: 'Using a handheld mobile phone while driving is:', options: ['Permitted in slow traffic', 'Permitted at red lights', 'A punishable traffic offence', 'Allowed for navigation'], answer_index: 2 },
    { id: 210, text: 'Validity of a Pollution Under Control (PUC) certificate for a new BS-VI vehicle after its first year is typically:', options: ['1 month', '6 months or 12 months as notified', '10 years', 'Lifetime'], answer_index: 1 },
    { id: 211, text: 'When parking uphill on a road with a kerb, turn your front wheels:', options: ['Away from the kerb', 'Towards the kerb', 'Straight ahead', 'Left only'], answer_index: 0 },
  ];

  const mixedQuestions = [
    ...roadSignsQuestions.slice(0, 6),
    ...trafficRulesQuestions.slice(0, 5),
    { id: 301, text: 'Before changing lanes on a Pune highway, the correct sequence is:', options: ['Steer then indicator', 'Mirror – Signal – Blind spot check – Manoeuvre', 'Honk and turn quickly', 'Brake hard then turn'], answer_index: 1 },
    { id: 302, text: 'What documents must always be carried (physical or DigiLocker/mParivahan) while driving?', options: ['DL, RC, Insurance, PUC', 'Only DL', 'Only Insurance and Aadhaar', 'Passport and PAN'], answer_index: 0 },
    { id: 303, text: 'Tailgating (driving too close to the vehicle ahead) is dangerous because:', options: ['It saves fuel', 'It leaves insufficient stopping distance if the front vehicle brakes suddenly', 'It improves visibility', 'It is required in city traffic'], answer_index: 1 },
    { id: 304, text: 'What does a continuous yellow line along the edge of the road usually signify?', options: ['Free parking', 'No parking / restricted stopping', 'Two-wheeler lane', 'Speed breaker ahead'], answer_index: 1 },
  ];

  const practice_tests = [
    { id: 1, title: 'Road Signs Mastery', category: 'road_signs', duration_minutes: 10, questions: roadSignsQuestions },
    { id: 2, title: 'Maharashtra Traffic Rules', category: 'traffic_rules', duration_minutes: 10, questions: trafficRulesQuestions },
    { id: 3, title: 'RTO Mixed Mock Exam', category: 'mixed', duration_minutes: 10, questions: mixedQuestions },
  ];

  const practice_attempts = [
    { id: 1, learner_id: 1, test_id: 1, score_percent: 90, answers: [], taken_at: `${iso(subDays(now, 8))}T18:00:00Z` },
    { id: 2, learner_id: 1, test_id: 2, score_percent: 82, answers: [], taken_at: `${iso(subDays(now, 5))}T19:15:00Z` },
    { id: 3, learner_id: 1, test_id: 3, score_percent: 87, answers: [], taken_at: `${iso(subDays(now, 2))}T17:45:00Z` },
    { id: 4, learner_id: 2, test_id: 1, score_percent: 80, answers: [], taken_at: `${iso(subDays(now, 4))}T14:00:00Z` },
    { id: 5, learner_id: 2, test_id: 2, score_percent: 70, answers: [], taken_at: `${iso(subDays(now, 2))}T14:30:00Z` },
    { id: 6, learner_id: 3, test_id: 3, score_percent: 93, answers: [], taken_at: `${iso(subDays(now, 1))}T12:00:00Z` },
  ];

  // Breakdowns (Car #7 won't start)
  const breakdowns = [
    {
      id: 1,
      vehicle_id: 7,
      reported_by: 'Priya Deshmukh',
      reported_at: `${today}T06:25:00Z`,
      description: 'Car #7 starter motor clicking, battery voltage dropped — will not crank at Kothrud stand.',
      status: 'open',
      repair_cost: 0,
      affected_lesson_ids: lessons.filter((l) => l.vehicle_id === 7 && l.lesson_date === today && l.status === 'scheduled').map((l) => l.id),
    },
    {
      id: 2,
      vehicle_id: 3,
      reported_by: 'Sanjay Pawar',
      reported_at: `${iso(subDays(now, 9))}T10:15:00Z`,
      description: 'Dual-control brake cable slackened, adjusted at workshop.',
      status: 'resolved',
      repair_cost: 185000,
      affected_lesson_ids: [],
    },
  ];

  // 2 Fines (fine #1 matches fineLessonId yesterday 16:00–16:45 on vehicle 2)
  const fines = [
    {
      id: 1,
      vehicle_id: 2,
      offence: 'Signal jump at Balewadi Phata e-Challan camera',
      fine_date: yesterday,
      fine_time: '16:20',
      amount: 100000,
      challan_no: 'MH12EC202699182',
      lesson_id: fineLessonId,
      instructor_id: 4,
      learner_id: 4,
      status: 'unpaid',
    },
    {
      id: 2,
      vehicle_id: 5,
      offence: 'No-parking zone stop near FC Road',
      fine_date: iso(subDays(now, 7)),
      fine_time: '11:10',
      amount: 50000,
      challan_no: 'MH12EC202688321',
      lesson_id: null,
      instructor_id: 1,
      learner_id: null,
      status: 'paid',
    },
  ];

  // Invoices & Payments (50/50 split + 18% GST on school fees + Govt fees separate without GST)
  const invoices = [
    {
      id: 1,
      invoice_no: 'FG-INV-2026-001',
      learner_id: 1,
      items: [
        { description: 'Car + Licence Course Tuition Fee', amount: 850000, gst_applicable: true },
        { description: 'RTO Government LL + DL Official Fees (No GST)', amount: 200000, gst_applicable: false },
      ],
      subtotal: 850000,
      gst_amount: 153000,
      govt_fees: 200000,
      total: 1203000,
      paid: 601500,
      balance: 601500,
      issued_at: `${iso(subDays(now, 24))}T11:00:00Z`,
    },
    {
      id: 2,
      invoice_no: 'FG-INV-2026-002',
      learner_id: 2,
      items: [{ description: 'Car Learner Course Tuition Fee', amount: 750000, gst_applicable: true }],
      subtotal: 750000,
      gst_amount: 135000,
      govt_fees: 0,
      total: 885000,
      paid: 885000,
      balance: 0,
      issued_at: `${iso(subDays(now, 20))}T14:00:00Z`,
    },
    {
      id: 3,
      invoice_no: 'FG-INV-2026-003',
      learner_id: 3,
      items: [
        { description: 'Car + Licence Course Tuition Fee', amount: 850000, gst_applicable: true },
        { description: 'RTO Government LL + DL Official Fees (No GST)', amount: 200000, gst_applicable: false },
      ],
      subtotal: 850000,
      gst_amount: 153000,
      govt_fees: 200000,
      total: 1203000,
      paid: 600000,
      balance: 603000,
      issued_at: `${iso(subDays(now, 15))}T10:30:00Z`,
    },
    {
      id: 4,
      invoice_no: 'FG-INV-2026-004',
      learner_id: 4,
      items: [{ description: 'Two-Wheeler Course Tuition Fee', amount: 350000, gst_applicable: true }],
      subtotal: 350000,
      gst_amount: 63000,
      govt_fees: 0,
      total: 413000,
      paid: 206500,
      balance: 206500,
      issued_at: `${iso(subDays(now, 12))}T12:00:00Z`,
    },
    {
      id: 5,
      invoice_no: 'FG-INV-2026-005',
      learner_id: 5,
      items: [{ description: 'Car Learner Course Tuition Fee', amount: 750000, gst_applicable: true }],
      subtotal: 750000,
      gst_amount: 135000,
      govt_fees: 0,
      total: 885000,
      paid: 442500,
      balance: 442500,
      issued_at: `${iso(subDays(now, 10))}T16:00:00Z`,
    },
  ];

  const payments = [
    { id: 1, learner_id: 1, invoice_id: 1, amount: 601500, payment_method: 'UPI', payment_type: 'course_fee', payment_date: iso(subDays(now, 24)), status: 'paid', reference_no: 'UPI-409128374' },
    { id: 2, learner_id: 2, invoice_id: 2, amount: 885000, payment_method: 'card', payment_type: 'course_fee', payment_date: iso(subDays(now, 20)), status: 'paid', reference_no: 'POS-99182' },
    { id: 3, learner_id: 3, invoice_id: 3, amount: 600000, payment_method: 'UPI', payment_type: 'course_fee', payment_date: iso(subDays(now, 15)), status: 'paid', reference_no: 'UPI-409911223' },
    { id: 4, learner_id: 4, invoice_id: 4, amount: 206500, payment_method: 'cash', payment_type: 'course_fee', payment_date: iso(subDays(now, 12)), status: 'paid', reference_no: 'CASH-114' },
    { id: 5, learner_id: 5, invoice_id: 5, amount: 442500, payment_method: 'UPI', payment_type: 'course_fee', payment_date: today, status: 'paid', reference_no: 'UPI-510023991' },
    { id: 6, learner_id: 9, invoice_id: null, amount: 70000, payment_method: 'UPI', payment_type: 'refresher', payment_date: today, status: 'paid', reference_no: 'UPI-510099881' },
  ];

  // Payroll (last month + current month)
  const payroll = instructors
    .filter((i) => i.approval_status === 'approved')
    .flatMap((inst, idx) => [
      {
        id: idx * 2 + 1,
        instructor_id: inst.id,
        month: prevMonth,
        hours_taught: 48 + (idx % 12),
        lessons_count: 64 + (idx % 15),
        rate: inst.hourly_rate,
        amount: (48 + (idx % 12)) * inst.hourly_rate,
        status: 'paid',
      },
      {
        id: idx * 2 + 2,
        instructor_id: inst.id,
        month: currMonth,
        hours_taught: 24 + (idx % 8),
        lessons_count: 32 + (idx % 10),
        rate: inst.hourly_rate,
        amount: (24 + (idx % 8)) * inst.hourly_rate,
        status: 'pending',
      },
    ]);

  const notifications = [
    { id: 1, user_id: 1, type: 'alert', title: 'Car #7 breakdown reported', message: 'MH12 GH 7007 failed to start at Kothrud. 2 lessons need reassignment.', link: '/vehicles?tab=breakdowns', read: false, created_at: `${today}T06:25:00Z` },
    { id: 2, user_id: 1, type: 'alert', title: 'Vikram Patil on sick leave today', message: 'Reassign his morning lessons (including Aarav Kulkarni at 7:00 AM).', link: '/instructors/3', read: false, created_at: `${today}T06:10:00Z` },
    { id: 3, user_id: 1, type: 'info', title: '1 instructor awaiting approval', message: 'Omkar Bhosale submitted a professional instructor profile.', link: '/instructors?tab=approvals', read: false, created_at: `${iso(subDays(now, 1))}T11:35:00Z` },
    { id: 4, user_id: 5, type: 'reminder', title: 'Upcoming lesson tomorrow', message: 'Remember your 45-min practice lesson tomorrow at 7:00 AM.', link: '/lessons', read: false, created_at: `${today}T08:00:00Z` },
    { id: 5, user_id: 2, type: 'reminder', title: 'Morning schedule ready', message: 'You have 4 dual-control car lessons scheduled today.', link: '/lessons', read: false, created_at: `${today}T06:00:00Z` },
  ];

  return {
    users,
    courses,
    instructors,
    instructor_leaves,
    vehicles,
    vehicle_documents,
    vehicle_services,
    fuel_logs,
    learners,
    learner_documents,
    licences,
    rto_tests,
    enquiries,
    lessons,
    lesson_feedback,
    practice_tests,
    practice_attempts,
    breakdowns,
    fines,
    invoices,
    payments,
    payroll,
    notifications,
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function getDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore corrupted storage
  }
  const seed = buildSeedData();
  saveDb(seed);
  return seed;
}

export function saveDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  return db;
}

export function resetDb() {
  const seed = buildSeedData();
  saveDb(seed);
  return seed;
}

export function nextId(list = []) {
  if (!list.length) return 1;
  return Math.max(...list.map((x) => Number(x.id) || 0)) + 1;
}

export function mockDelay(ms = 220) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function throwApiError(statusCode, detail) {
  const err = new Error(typeof detail === 'string' ? detail : 'Request failed');
  err.response = {
    status: statusCode,
    data: { detail, status_code: statusCode },
  };
  throw err;
}
