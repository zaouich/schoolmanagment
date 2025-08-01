import React, { useState, useEffect, forwardRef } from 'react'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Dialog from '@mui/material/Dialog'
import Button from '@mui/material/Button'
import { styled } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import IconButton from '@mui/material/IconButton'
import Fade from '@mui/material/Fade'
import Divider from '@mui/material/Divider'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'
import Card from '@mui/material/Card'
import { useTheme } from '@mui/material/styles'
import { useForm, Controller } from 'react-hook-form'

// ** Custom Component Import
import CustomTextField from 'src/@core/components/mui/text-field'
import DatePicker from 'react-datepicker'

// ** Icon Imports
import Icon from 'src/@core/components/icon'
import DatePickerWrapper from 'src/@core/styles/libs/react-datepicker'
import Cookies from 'js-cookie'
import axios from 'axios'
import { CircularProgress, LinearProgress } from '@mui/material'
import Snack from './Snack'

const Transition = forwardRef(function Transition(props, ref) {
  return <Fade ref={ref} {...props} />
})

const CustomCloseButton = styled(IconButton)(({ theme }) => ({
  top: 0,
  right: 0,
  color: 'grey.500',
  position: 'absolute',
  boxShadow: theme.shadows[2],
  transform: 'translate(10px, -10px)',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: `${theme.palette.background.paper} !important`,
  transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
  '&:hover': {
    transform: 'translate(7px, -5px)'
  }
}))

const AddAbsences = ({ setAddAction, addAction, onClose, handleAddAbsences }) => {
  const [show, setShow] = useState(false)
  // snack states
  const [open, setOpen] = useState(false)
  const [snackMessage, setSnackMessage] = useState(null)
  const [snackType, setSnackType] = useState(null)

  const [time, setTime] = useState(() => {
    const now = new Date()
    now.setMinutes(0)
    return now
  })
  const [toTime, setToTime] = useState(new Date(time.getTime() + 60 * 60 * 1000))
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [selectedClass, setSelectedClass] = useState(0)
  const [subjects, setSubjects] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(false)
  const [saveLoading, setSaveLoading] = useState(false)
  const [fetchStudents, setFetchStudents] = useState(false)

  const defaultValues = {
    class: '',
    teacher: '',
    semester: '',
    sunject: '',
    from: time,
    to: toTime,
    day: new Date()
  }

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ defaultValues })

  const theme = useTheme()
  const { direction } = theme
  const popperPlacement = direction === 'ltr' ? 'bottom-start' : 'bottom-end'

  useEffect(() => {
    setShow(addAction)
  }, [addAction])

  // get students :
  useEffect(() => {
    const fetchData = async () => {
      try {
        const accessToken = Cookies.get('AccessToken')

        const currentYear = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/years?current=1`, {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        })

        if (selectedClass !== 0 && fetchStudents) {
          // Check fetchStudents flag
          setLoading(true)
          const response = await axios.get(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/students?year_id=${currentYear.data[0].id}&class=${selectedClass}`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`
              }
            }
          )
          const studentsName = []
          response.data.map(e => studentsName.push({ id: e.id, name: e.user.lastName + ' ' + e.user.firstName }))
          const formattedStudents = studentsName.map(student => ({
            id: student.id,
            name: student.name,
            absence: false,
            delay: false,
            justification: false,
            comment: ''
          }))

          setLoading(false)
          setStudents(formattedStudents)
        }
        // Reset fetchStudents flag after fetching data
        setFetchStudents(false)
      } catch (error) {
        console.error('Error fetching data:', error)
      }
    }

    fetchData()
  }, [selectedClass, fetchStudents])

  // get classes :
  useEffect(() => {
    const fetchData = async () => {
      try {
        const accessToken = Cookies.get('AccessToken')

        const currentYear = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/years?current=1`, {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        })

        const classesData = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/classes`, {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        })
        const subjectsData = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subjects`, {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        })

        const teachersData = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/teachers?year_id=${currentYear.data[0].id}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`
            }
          }
        )

        const classesName = []
        const subjectsName = []
        const teachersName = []

        classesData.data.map(e => classesName.push({ id: e.id, name: e.name }))
        subjectsData.data.map(e => subjectsName.push({ id: e.id, name: e.name }))
        teachersData.data.map(e => teachersName.push({ id: e.id, name: e.user.firstName + ' ' + e.user.lastName }))
        setClasses(classesName)
        setSubjects(subjectsName)
        setTeachers(teachersName)
      } catch (error) {
        console.error('Error fetching data:', error)
      }
    }

    fetchData()
  }, [])

  const handleClose = () => {
    setShow(false)
    setAddAction(false)
    reset(defaultValues)
    setStudents([])
  }

  // clear date
  const clearDate = () => {
    setSelectedDate(null)
  }

  const handleCheckboxChange = (index, key) => {
    const updatedStudents = [...students]
    updatedStudents[index][key] = !updatedStudents[index][key]
    setStudents(updatedStudents)
  }

  const handleCommentChange = (index, value) => {
    const updatedStudents = [...students]
    updatedStudents[index].comment = value
    setStudents(updatedStudents)
  }

  const onSubmit = async data => {
    try {
      setSaveLoading(true)

      const accessToken = Cookies.get('AccessToken')

      const currentYear = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/years?current=1`, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      })
      const currentUserId = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users?app_year=${currentYear.data[0].id}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      )

      const studentData = []
      students.map(e =>
        studentData.push({
          student_id: e.id,
          type: e.absence == true ? 'absence' : e.delay == true ? 'delay' : false,
          is_justified: e.justification,
          comment: e.comment
        })
      )
      const studentsAbsence = studentData.filter(e => e.type != false)

      function formatDate(dateString) {
        const parsedDate = new Date(dateString)
        const year = parsedDate.getFullYear()
        const month = String(parsedDate.getMonth() + 1).padStart(2, '0')
        const day = String(parsedDate.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }
      function formatTime(dateString) {
        const parsedDate = new Date(dateString)
        const hours = String(parsedDate.getUTCHours()).padStart(2, '0')
        const minutes = String(parsedDate.getUTCMinutes()).padStart(2, '0')
        return `${hours}:${minutes}`
      }

      const dataAbsences = studentsAbsence.map(absence => ({
        ...absence,
        classe_id: data.class,
        teacher_id: data.teacher,
        semester: data.semester == 's2' ? 2 : 1,
        subject_id: data.subject,
        from: formatTime(data.from),
        to: formatTime(data.to),
        date: formatDate(data.day),
        year_id: currentYear.data[0].id,
        created_by: currentUserId.data.admin.id
      }))

      for (const absence of dataAbsences) {
        await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/absences`, absence, {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        })
      }
      setOpen(true)
      setSnackType('success')
      setSnackMessage('Absences created successfully!')
      handleAddAbsences()
      handleClose()
      setSaveLoading(false)
    } catch (error) {
      setOpen(true)
      setSnackType('error')
      setSnackMessage("You can't create multiple absences. Instead, you can edit an existing absence if needed!")
      setSaveLoading(false)
    }
  }

  return (
    <>
      <Dialog
        fullWidth
        open={show}
        maxWidth='md'
        scroll='body'
        onClose={handleClose}
        TransitionComponent={Transition}
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent
            sx={{
              pb: theme => `${theme.spacing(8)} !important`,
              px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
              pt: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
            }}
          >
            <CustomCloseButton onClick={handleClose}>
              <Icon icon='tabler:x' fontSize='1.25rem' />
            </CustomCloseButton>
            <Box sx={{ mb: 8, textAlign: 'center' }}>
              <Typography variant='h3' sx={{ mb: 3 }}>
                Add Absences
              </Typography>
            </Box>
            <Divider sx={{ mb: '40px !important' }} />
            <Grid container spacing={6}>
              <Grid item sm={6} xs={12}>
                <Controller
                  name='class'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <CustomTextField
                      select
                      fullWidth
                      value={value}
                      label='Classes'
                      onChange={e => {
                        onChange(e.target.value)
                        setSelectedClass(e.target.value)
                        setFetchStudents(true)
                      }}
                      error={Boolean(errors.class)}
                      helperText={errors.class && 'This field is required'}
                      SelectProps={{ value: value || 'default' }}
                    >
                      <MenuItem value='default' disabled>
                        Select Classes first
                      </MenuItem>
                      {classes.map(e => (
                        <MenuItem key={e.id} value={e.id}>
                          {e.name}
                        </MenuItem>
                      ))}
                    </CustomTextField>
                  )}
                />
              </Grid>

              <Grid item sm={6} xs={12}>
                <Controller
                  name='subject'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <CustomTextField
                      select
                      fullWidth
                      value={value}
                      onChange={onChange}
                      error={Boolean(errors.subject)}
                      helperText={errors.subject && 'This field is required'}
                      SelectProps={{ value: value || 'default', onChange: e => onChange(e) }}
                      label='Subjects'
                    >
                      <MenuItem value='default' disabled>
                        Select Subjects first
                      </MenuItem>
                      {subjects.map(e => (
                        <MenuItem value={e.id}>{e.name}</MenuItem>
                      ))}
                    </CustomTextField>
                  )}
                />
              </Grid>
              <Grid item sm={6} xs={12}>
                <Controller
                  name='teacher'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <CustomTextField
                      label='Teacher'
                      select
                      fullWidth
                      value={value}
                      onChange={onChange}
                      error={Boolean(errors.teacher)}
                      helperText={errors.teacher && 'This field is required'}
                      SelectProps={{ value: value || 'default', onChange: e => onChange(e) }}
                    >
                      <MenuItem value='default'>Select Teacher first</MenuItem>
                      {teachers.map(e => (
                        <MenuItem value={e.id}>{e.name}</MenuItem>
                      ))}
                    </CustomTextField>
                  )}
                />
              </Grid>
              <Grid item sm={6} xs={12}>
                <Box
                  sx={{
                    gap: 2,
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' }
                  }}
                >
                  <DatePickerWrapper>
                    <Controller
                      name='from'
                      control={control}
                      rules={{ required: true }}
                      render={({ field: { value, onChange } }) => (
                        <DatePicker
                          showTimeSelect
                          selected={value}
                          timeIntervals={15}
                          showTimeSelectOnly
                          dateFormat='h:mm aa'
                          id='time-only-picker'
                          popperPlacement={popperPlacement}
                          onChange={e => onChange(e)}
                          customInput={
                            <CustomTextField
                              fullWidth
                              value={value}
                              onChange={onChange}
                              label='From'
                              error={Boolean(errors.from)}
                              {...(errors.from && { helperText: 'This field is required' })}
                            />
                          }
                        />
                      )}
                    />
                  </DatePickerWrapper>

                  <DatePickerWrapper>
                    <Controller
                      name='to'
                      control={control}
                      rules={{ required: true }}
                      render={({ field: { value, onChange } }) => (
                        <DatePicker
                          showTimeSelect
                          selected={value}
                          timeIntervals={15}
                          showTimeSelectOnly
                          dateFormat='h:mm aa'
                          id='time-only-picker'
                          popperPlacement={popperPlacement}
                          onChange={e => onChange(e)}
                          customInput={
                            <CustomTextField
                              fullWidth
                              value={value}
                              onChange={onChange}
                              label='To'
                              error={Boolean(errors.to)}
                              {...(errors.to && { helperText: 'This field is required' })}
                            />
                          }
                        />
                      )}
                    />
                  </DatePickerWrapper>
                </Box>
              </Grid>
              <Grid item sm={6} xs={12}>
                <Controller
                  name='semester'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <CustomTextField
                      select
                      defaultValue='Status'
                      fullWidth
                      label='Semester'
                      value={value}
                      onChange={onChange}
                      error={Boolean(errors.semester)}
                      helperText={errors.semester && 'This field is required'}
                      SelectProps={{ value: value || 'default', onChange: e => onChange(e) }}
                    >
                      <MenuItem value='default'>Select Semester</MenuItem>
                      <MenuItem value='s1'>Semester 1</MenuItem>
                      <MenuItem value='s2'>Semester 2</MenuItem>
                    </CustomTextField>
                  )}
                />
              </Grid>

              <Grid item sm={6} xs={12}>
                <DatePickerWrapper>
                  <Controller
                    name='day'
                    control={control}
                    rules={{ required: true }}
                    render={({ field: { value, onChange } }) => (
                      <DatePicker
                        selected={value}
                        onChange={e => onChange(e)}
                        placeholderText='MM/DD/YYYY'
                        customInput={
                          <CustomTextField
                            fullWidth
                            label='Day of Absence'
                            value={value}
                            onChange={onChange}
                            error={Boolean(errors.day)}
                            aria-describedby='validation-basic-dob'
                            {...(errors.day && { helperText: 'This field is required' })}
                            InputProps={{
                              startAdornment: (
                                <Box sx={{ mr: 2, display: 'flex' }}>
                                  <Icon fontSize='1.25rem' icon='uiw:date' />
                                </Box>
                              ),
                              endAdornment: (
                                <IconButton size='small' title='Clear' aria-label='Clear' onClick={clearDate}>
                                  <Icon fontSize='1.25rem' icon='tabler:x' />
                                </IconButton>
                              )
                            }}
                          />
                        }
                      />
                    )}
                  />
                </DatePickerWrapper>
              </Grid>
            </Grid>
            <Card sx={{ mt: '30px !important' }} variant='outlined'>
              <TableContainer>
                {loading && <LinearProgress />}

                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Absence</TableCell>
                      <TableCell>Delay</TableCell>
                      <TableCell>Justification</TableCell>
                      <TableCell>Comment</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {students.map((student, index) => (
                      <TableRow key={student.id}>
                        <TableCell>{student.name}</TableCell>
                        <TableCell>
                          <Checkbox checked={student.absence} onChange={() => handleCheckboxChange(index, 'absence')} />
                        </TableCell>
                        <TableCell>
                          <Checkbox checked={student.delay} onChange={() => handleCheckboxChange(index, 'delay')} />
                        </TableCell>
                        <TableCell>
                          <Checkbox
                            checked={student.justification}
                            onChange={() => handleCheckboxChange(index, 'justification')}
                          />
                        </TableCell>
                        <TableCell>
                          <CustomTextField
                            value={student.comment}
                            onChange={e => handleCommentChange(index, e.target.value)}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          </DialogContent>
          <DialogActions
            sx={{
              justifyContent: 'center',
              px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
              pb: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
            }}
          >
            <Button
              color={saveLoading == true ? 'secondary' : 'success'}
              type='submit'
              variant='contained'
              sx={{ mr: 1 }}
              disabled={saveLoading}
            >
              {saveLoading == true ? <CircularProgress size={18} /> : 'Save'}
            </Button>
            <Button color='warning' variant='contained' onClick={handleClose}>
              Cancel
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      <Snack
        open={open}
        setOpen={setOpen}
        snackMessage={snackMessage}
        snackType={snackType}
        setSnackMessage={setSnackMessage}
        setSnackType={setSnackType}
      />
    </>
  )
}

export default AddAbsences
