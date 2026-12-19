import { useMemo } from 'react';
import useAuth from './useAuth';
import useFetch from './useFetch';
import {
  coursesApi,
  publicApi,
  instructorsApi,
  vehiclesApi,
  learnersApi,
  settingsApi,
  USE_MOCKS,
} from '../services/api';
import { DEFAULT_SETTINGS, ROLES } from '../services/constants';

export default function useLookups({ includeLearners = true } = {}) {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;

  const coursesRes = useFetch(
    () => (isAdmin ? coursesApi.list() : publicApi.getCourses()),
    [isAdmin],
    { enabled: Boolean(user) }
  );
  const instructorsRes = useFetch(() => instructorsApi.list({ include_all: true }), [], {
    enabled: isAdmin || user?.role === ROLES.INSTRUCTOR,
  });
  const vehiclesRes = useFetch(() => vehiclesApi.list(), [], {
    enabled: isAdmin || user?.role === ROLES.INSTRUCTOR,
  });
  const learnersRes = useFetch(() => learnersApi.list(), [], {
    enabled: Boolean(includeLearners && isAdmin),
  });
  const settingsRes = useFetch(() => settingsApi.get(), [], {
    enabled: Boolean(isAdmin && USE_MOCKS),
  });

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
    if (isAdmin || user?.role === ROLES.INSTRUCTOR) {
      instructorsRes.refetch();
      vehiclesRes.refetch();
    }
    if (includeLearners && isAdmin) learnersRes.refetch();
    if (isAdmin && USE_MOCKS) settingsRes.refetch();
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
