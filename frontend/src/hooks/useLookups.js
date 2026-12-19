import { useMemo } from 'react';
import useFetch from './useFetch';
import { coursesApi, instructorsApi, vehiclesApi, learnersApi, settingsApi } from '../services/api';
import { DEFAULT_SETTINGS } from '../services/constants';

export default function useLookups({ includeLearners = true } = {}) {
  const coursesRes = useFetch(() => coursesApi.list(), []);
  const instructorsRes = useFetch(() => instructorsApi.list({ include_all: true }), []);
  const vehiclesRes = useFetch(() => vehiclesApi.list(), []);
  const learnersRes = useFetch(() => learnersApi.list(), [], { enabled: includeLearners });
  const settingsRes = useFetch(() => settingsApi.get(), []);

  const courses = useMemo(() => coursesRes.data?.items || [], [coursesRes.data]);
  const instructors = useMemo(() => instructorsRes.data?.items || [], [instructorsRes.data]);
  const vehicles = useMemo(() => vehiclesRes.data?.items || [], [vehiclesRes.data]);
  const learners = useMemo(() => learnersRes.data?.items || [], [learnersRes.data]);
  const settings = settingsRes.data || DEFAULT_SETTINGS;

  const maps = useMemo(() => {
    const courseById = Object.fromEntries(courses.map((c) => [Number(c.id), c]));
    const instructorById = Object.fromEntries(instructors.map((i) => [Number(i.id), i]));
    const vehicleById = Object.fromEntries(vehicles.map((v) => [Number(v.id), v]));
    const learnerById = Object.fromEntries(learners.map((l) => [Number(l.id), l]));
    return { courseById, instructorById, vehicleById, learnerById };
  }, [courses, instructors, vehicles, learners]);

  const refetchAll = () => {
    coursesRes.refetch();
    instructorsRes.refetch();
    vehiclesRes.refetch();
    if (includeLearners) learnersRes.refetch();
    settingsRes.refetch();
  };

  return {
    courses,
    instructors,
    vehicles,
    learners,
    settings,
    ...maps,
    loading: coursesRes.loading || instructorsRes.loading || vehiclesRes.loading,
    refetchAll,
  };
}
