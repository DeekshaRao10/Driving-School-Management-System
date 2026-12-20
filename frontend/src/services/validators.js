import { z } from 'zod';

export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
export const VEHICLE_PLATE_REGEX = /^[A-Z]{2}\d{2}\s?[A-Z]{1,2}\s?\d{4}$/;

export const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const signUpSchema = z
  .object({
    role: z.enum(['student', 'instructor'], {
      required_error: 'Please choose Student or Instructor',
    }),
    full_name: z.string().trim().min(2, 'Full name is required'),
    email: z.string().trim().email('Enter a valid email address'),
    phone: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, 'Enter a valid 10-digit Indian mobile number'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/\d/, 'Password must include at least one number'),
    confirm_password: z.string().min(1, 'Please confirm your password'),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

export const learnerProfileSchema = z.object({
  address: z.string().trim().min(5, 'Please enter your Pune pickup/home address'),
  course_id: z.coerce.number().int().positive('Please select a driving course'),
});

export const instructorProfileSchema = z.object({
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Select gender' }),
  licence_number: z.string().trim().min(6, 'Enter a valid driving licence number'),
  experience_years: z.coerce.number().min(0, 'Cannot be negative').max(50),
  vehicle_types: z.array(z.enum(['car', 'scooter'])).min(1, 'Select at least one vehicle type'),
  shift: z.enum(['morning', 'evening']),
  address: z.string().trim().min(5, 'Address is required'),
});

export const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  phone: z.string().trim().regex(INDIAN_MOBILE_REGEX, 'Valid 10-digit mobile required'),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')),
  source: z.enum(['call', 'walk_in', 'whatsapp']),
  vehicle_interest: z.enum(['car', 'scooter']),
  course_id: z.coerce.number().int().positive('Select a course'),
  has_learner_licence: z.boolean().default(false),
  preferred_time: z.string().optional().default(''),
  pickup_location: z.string().optional().default(''),
  follow_up_date: z.string().optional().default(''),
  notes: z.string().optional().default(''),
});

export const vehicleSchema = z.object({
  vehicle_number: z
    .string()
    .trim()
    .toUpperCase()
    .regex(VEHICLE_PLATE_REGEX, 'Format: MH12 AB 1234'),
  vehicle_type: z.enum(['car', 'scooter']),
  model: z.string().trim().min(2, 'Model name required'),
  fuel_type: z.enum(['petrol', 'diesel', 'cng', 'electric']),
  odometer_km: z.coerce.number().min(0, 'Odometer cannot be negative'),
  status: z.enum(['available', 'maintenance', 'breakdown']).default('available'),
});

export const paymentSchema = z.object({
  learner_id: z.coerce.number().int().positive('Select a learner'),
  amount_rupees: z.coerce.number().positive('Amount must be greater than 0'),
  payment_method: z.enum(['UPI', 'cash', 'card']),
  payment_type: z.enum(['course_fee', 'extra_lesson', 'licence_service', 'refresher']),
  payment_date: z.string().min(1, 'Payment date required'),
  reference_no: z.string().optional().default(''),
});

export const fineSchema = z.object({
  vehicle_id: z.coerce.number().int().positive('Select a vehicle'),
  fine_date: z.string().min(1, 'Date required'),
  fine_time: z.string().min(1, 'Time required'),
  offence: z.string().trim().min(3, 'Offence description required'),
  amount_rupees: z.coerce.number().positive('Amount must be greater than 0'),
  challan_no: z.string().trim().min(3, 'Challan number required'),
});

export const breakdownSchema = z.object({
  vehicle_id: z.coerce.number().int().positive('Select a vehicle'),
  description: z.string().trim().min(5, 'Describe the breakdown issue'),
});

export const publicEnquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter your full name (min 2 characters)')
    .max(60, 'Name must be 60 characters or fewer'),
  phone: z
    .string()
    .trim()
    .regex(INDIAN_MOBILE_REGEX, 'Enter a valid 10-digit Indian mobile number'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .or(z.literal(''))
    .optional(),
  vehicle_interest: z.enum(['scooter', 'car'], {
    error: 'Choose scooter or car',
  }),
  course_id: z.union([z.coerce.number(), z.literal('')]).optional(),
  has_learner_licence: z.boolean(),
  wants_trial: z.boolean().optional(),
  preferred_time: z.enum(['morning', 'afternoon', 'evening']).optional(),
  pickup_location: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(300, 'Keep message under 300 characters').optional(),
  consent: z.literal(true, {
    error: 'Please agree so our Pune team can contact you',
  }),
  company_website: z.string().optional(),
});
