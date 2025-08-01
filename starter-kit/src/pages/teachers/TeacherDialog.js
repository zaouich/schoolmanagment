// ** React Imports
import { useState, forwardRef, useEffect, Fragment } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import Dialog from '@mui/material/Dialog'
import Button from '@mui/material/Button'
import { styled } from '@mui/material/styles'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Fade from '@mui/material/Fade'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import IconButton from '@mui/material/IconButton'
import Divider from '@mui/material/Divider'
import { CircularProgress } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import Snack from './Snack'

// ** Custom Component Import
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Icon Imports
import Icon from 'src/@core/components/icon'
import { Controller, useForm } from 'react-hook-form'
import { TextField } from '@mui/material'
import { useImperativeHandle } from 'react'
import Cookies from 'js-cookie'
import axios from 'axios'
import DatePicker from 'react-datepicker'
import DatePickerWrapper from 'src/@core/styles/libs/react-datepicker'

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

const TeacherDialog = forwardRef((props, ref) => {
  const form = new FormData()

  // ** States
  const [teachers, setTeachers] = useState(props.teachers)
  const theme = useTheme()

  useEffect(() => {
    setTeachers(props.teachers)
  }, [props.teachers, teachers.length])

  const [show, setShow] = useState(false)
  const [action, setAction] = useState('edit')
  const [selectedTeacher, setSelectedTeacher] = useState()
  const [saveLoading, setSaveLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [snackMessage, setSnackMessage] = useState(null)
  const [snackType, setSnackType] = useState(null)

  const editTeacher = async teacher_id => {
    const accessToken = Cookies.get('AccessToken')

    const oneTeacher = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/teachers/${teacher_id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    })

    const teacherData = {
      first_name: oneTeacher.data.user.firstName,
      last_name: oneTeacher.data.user.lastName,
      email: oneTeacher.data.user.email,
      phone: oneTeacher.data.user.phone,
      gender: oneTeacher.data.user.gender,
      address: oneTeacher.data.user.address,
      birth_date: new Date(oneTeacher.data.user.birth_date)
    }

    setSelectedTeacher(oneTeacher.data)

    setAction('edit')

    const fields = [
      'first_name',
      'last_name',
      'email',
      'phone',
      'gender',
      'classe_id',
      'level_id',
      'address',
      'birth_date'
    ]

    fields.map(field => {
      console.log(field, teacherData[field])
      setValue(field, teacherData[field])
    })

    setShow(true)
  }

  const addNewTeacher = () => {
    setAction('create')

    const fields = [
      'first_name',
      'last_name',
      'email',
      'phone',
      'gender',
      'classe_id',
      'level_id',
      'address',
      'birth_date'
    ]
    fields.map(field => {
      setValue(field, '')
    })

    setShow(true)
  }

  useImperativeHandle(ref, () => ({
    editTeacher,
    addNewTeacher
  }))

  const {
    handleSubmit,
    control,
    formState: { errors },
    setValue
  } = useForm()

  const onSubmit = data => {
    data.birth_date = data.birth_date.toISOString().slice(0, 10)

    if (action == 'edit') {
      setSaveLoading(true)

      const fields = ['first_name', 'last_name', 'email', 'phone', 'gender', 'level_id', 'address', 'birth_date']

      fields.map(field => {
        form.append(field, data[field])
      })
      form.append('year_id', Cookies.get('SelectedYear'))

      console.log(fields)
      const axiosConfig = {
        method: 'POST',
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/teachers/${selectedTeacher.id}`,
        data: form,
        params: {
          _method: 'PUT'
        },
        headers: {
          Authorization: 'Bearer ' + Cookies.get('AccessToken')
        }
      }
      axios(axiosConfig)
        .then(res => {
          const teacher = res.data.teacher
          const editedTeachers = {}
          console.log(teacher)
          editedTeachers.id = teacher.id
          editedTeachers.name = `${teacher.user.firstName} ${teacher.user.lastName}`
          editedTeachers.code = teacher.user.username
          editedTeachers.first_name = teacher.user.firstName
          editedTeachers.last_name = teacher.user.lastName
          editedTeachers.level_id = teacher.year_id
          editedTeachers.classe_id = teacher.classe?.id
          editedTeachers.classe = teacher.classe?.name || 'undefined'
          editedTeachers.level = teacher.classe?.level.name || 'undefined'
          editedTeachers.email = teacher.user.email
          editedTeachers.phone = teacher.user.phone
          editedTeachers.gender = teacher.user.gender
          editedTeachers.address = teacher.user.address

          const newTeachers = props.teachers.map(teacher => {
            if (teacher.id == selectedTeacher.id) {
              return editedTeachers
            }
            return teacher
          })
          props.setTeachers(newTeachers)
          setShow(false)
          setSaveLoading(false)
        })
        .catch(err => {
          setSaveLoading(false)

          console.log(err)
        })
    } else if (action == 'create') {
      setSaveLoading(true)

      if (data.classe_id == '') {
        data.classe_id = null
      }

      const fields = ['first_name', 'last_name', 'email', 'phone', 'gender', 'level_id', 'address', 'birth_date']
      if (data.classe_id) {
        fields.push('classe_id')
      }
      fields.map(field => {
        form.append(field, data[field])
      })

      form.append('year_id', Cookies.get('SelectedYear'))

      const axiosConfig = {
        method: 'POST',
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/teachers`,
        data: form,
        headers: {
          Authorization: 'Bearer ' + Cookies.get('AccessToken')
        }
      }
      axios(axiosConfig)
        .then(res => {
          const teacher = res.data.teacher
          const newTeachers = {}

          newTeachers.id = teacher.id
          newTeachers.name = `${teacher.user.firstName} ${teacher.user.lastName}`
          newTeachers.code = teacher.user.username
          newTeachers.birth_date = teacher.birth_date
          newTeachers.email = teacher.user.email
          newTeachers.phone = teacher.user.phone

          const allTeachers = [...props.teachers, newTeachers]
          console.log(allTeachers)
          props.setTeachers(allTeachers)
          setOpen(true)
          setSnackType('success')
          setSnackMessage('Teacher created successfully!')
          setShow(false)
          setSaveLoading(false)
        })
        .catch(err => {
          setSaveLoading(false)

          setOpen(true)
          setSnackType('error')
          setSnackMessage(err.data)
          console.log(err)
        })
    }
  }
  const handleClose = () => {
    setSaveLoading(false)
    setShow(false)
  }

  const CustomTextField = ({ field, error, ...rest }) => {
    return <TextField {...field} error={!!error} helperText={error?.message} {...rest} />
  }

  return (
    <>
      {show ? (
        <Dialog
          fullWidth
          open={show}
          maxWidth='md'
          scroll='body'
          onClose={handleClose}
          TransitionComponent={Transition}
          onBackdropClick={handleClose}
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
                <Typography variant='h3'>{action === 'edit' ? 'Edit Teacher' : 'Add New Teacher'}</Typography>
              </Box>
              <Divider sx={{ mb: '40px !important' }} />

              <Grid container spacing={6}>
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='first_name'
                    control={control}
                    rules={{ required: 'First name is required' }}
                    render={({ field }) => (
                      <CustomTextField {...field} error={errors.first_name} fullWidth label='First Name' />
                    )}
                  />
                </Grid>
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='last_name'
                    control={control}
                    rules={{ required: 'Last name is required' }}
                    render={({ field }) => (
                      <CustomTextField error={errors.last_name} {...field} fullWidth label='Last Name' />
                    )}
                  />
                </Grid>
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='email'
                    control={control}
                    rules={{ required: 'Email is required' }}
                    render={({ field }) => <CustomTextField error={errors.email} {...field} fullWidth label='Email' />}
                  />
                </Grid>
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='phone'
                    control={control}
                    render={({ field }) => <CustomTextField {...field} fullWidth label='Phone' />}
                  />
                </Grid>
                <Grid item sm={6} xs={12}>
                  <DatePickerWrapper>
                    <Controller
                      name='birth_date'
                      control={control}
                      rules={{ required: 'Birth date is required' }}
                      render={({ field: { value, onChange } }) => (
                        <DatePicker
                          selected={value}
                          onChange={e => onChange(e)}
                          placeholderText='MM/DD/YYYY'
                          customInput={
                            <CustomTextField
                              fullWidth
                              label='Birth Date'
                              value={value}
                              onChange={onChange}
                              error={errors.birth_date}
                              aria-describedby='validation-basic-dob'
                              {...(errors.day && { helperText: 'This field is required' })}
                            />
                          }
                        />
                      )}
                    />
                  </DatePickerWrapper>
                </Grid>
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='gender'
                    control={control}
                    rules={{ required: 'gender is required' }}
                    render={({ field: { value, onChange } }) => (
                      <CustomTextField
                        select
                        fullWidth
                        label='gender'
                        error={Boolean(errors.gender)}
                        {...(errors.gender && { helperText: errors.gender.message })}
                        SelectProps={{ value: value || 'default', onChange: e => onChange(e) }}
                      >
                        <MenuItem value='default' disabled>
                          Select gender
                        </MenuItem>
                        <MenuItem value='male'>male</MenuItem>
                        <MenuItem value='female'>female</MenuItem>
                      </CustomTextField>
                    )}
                  />
                </Grid>
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='address'
                    control={control}
                    render={({ field }) => <CustomTextField {...field} fullWidth label='Address' />}
                  />
                </Grid>
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='user_profile'
                    control={control}
                    defaultValue=''
                    rules={{ required: false }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type='file'
                        fullWidth
                        InputLabelProps={{
                          shrink: true
                        }}
                        label='Profile Image'
                        error={!!errors.photo}
                        helperText={errors.photo?.message}
                        onChange={e => {
                          const file = e.target.files[0]
                          form.append('photo', file)
                          field.onChange(e)
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='arabic_first_name'
                    control={control}
                    render={({ field }) => <CustomTextField {...field} fullWidth label='Arabic First Name' />}
                  />
                </Grid>
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='arabic_last_name'
                    control={control}
                    render={({ field }) => <CustomTextField {...field} fullWidth label='Arabic Last Name' />}
                  />
                </Grid>
              </Grid>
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
                {saveLoading == true ? <CircularProgress size={18} /> : 'Submit'}
              </Button>
              <Button color='warning' variant='contained' onClick={handleClose}>
                Cancel
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      ) : null}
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
})

export default TeacherDialog
