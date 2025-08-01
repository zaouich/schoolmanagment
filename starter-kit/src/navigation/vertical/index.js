import Cookies from 'js-cookie'

const navigation = () => {
  const adminMenu = [
    {
      title: 'Home',
      path: '/home',
      icon: 'tabler:smart-home'
    },
    {
      auth: false,
      title: 'Users',
      icon: 'mdi:users-outline',
      children: [
        {
          auth: false,
          title: 'Students',
          icon: 'ph:student-fill',
          path: '/students'
        },
        {
          auth: false,
          title: 'Teachers',
          icon: 'fa-solid:chalkboard-teacher',
          path: '/teachers'
        }
      ]
    },

    {
      auth: false,
      title: 'Classes',
      icon: 'mdi:google-classroom',
      path: '/classes'
    },
    {
      auth: false,
      title: 'Levels',
      icon: 'carbon:skill-level',
      path: '/levels'
    },
    {
      auth: false,
      title: 'Subjects',
      icon: 'material-symbols:subject-rounded',
      path: '/subjects'
    },
    { auth: false, title: 'Absences', icon: 'healthicons:i-schedule-school-date-time', path: '/absences' }
  ]

  const studentMenu = [
    {
      auth: false,
      title: 'marks',
      icon: 'ph:student-fill',
      path: '/studentsProfile/marks'
    },
    {
      auth: false,
      title: 'Absences',
      icon: 'healthicons:i-schedule-school-date-time',
      path: '/studentsProfile/absences'
    },
    {
      auth: false,
      title: 'Subjects',
      icon: 'material-symbols:subject',
      path: '/studentsProfile/subjects'
    }
  ]
  const role = Cookies.get('role')
  if (role == 'admin') {
    return adminMenu
  } else if (role == 'student') {
    return studentMenu
  }
}

export default navigation
