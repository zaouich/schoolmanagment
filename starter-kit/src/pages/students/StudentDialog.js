// ** React Imports
import { useState, forwardRef, useEffect } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import Switch from '@mui/material/Switch'
import Dialog from '@mui/material/Dialog'
import Button from '@mui/material/Button'
import { styled } from '@mui/material/styles'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import Fade from '@mui/material/Fade'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import DatePicker from 'react-datepicker'
import DatePickerWrapper from 'src/@core/styles/libs/react-datepicker'

// ** Custom Component Import
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Icon Imports
import Icon from 'src/@core/components/icon'
import { Controller, useForm } from 'react-hook-form'
import { TextField } from '@mui/material'
import { useImperativeHandle } from 'react'
import Cookies from 'js-cookie'
import axios from 'axios'
import { LoadingButton } from '@mui/lab'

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

const StudentDialog = forwardRef((props, ref) => {
  const form = new FormData()

  // ** States
  const [students, setStudents] = useState(props.students)
  const [loadingButton, setLoadingButton] = useState(false)

  useEffect(() => {
    setStudents(props.students)
  }, [props.students, students.length])
  const [languages, setLanguages] = useState([]) //

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */
  // ! both actions "state"
  const [show, setShow] = useState(false) // the dialog is opened or not  (from the props)
  const [action, setAction] = useState('edit') // type of the action       (from the props)

  /*
   ! edit elements action "states"
    */
  const [selectedStudent, setSelectedStudent] = useState() // the selected student infos  (from the props)

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */
  // !  watch if the edit button is toggled

  const editStudent = student_id => {
    //  ? get the student infos
    // ? get the array
    const selectedStudentsInfos = students.filter(el => {
      return el.id == student_id
    })

    // ? get the single element
    const selectedStudentInfos = selectedStudentsInfos[0]
    setSelectedStudent(selectedStudentInfos)

    // ? set the action to edit
    setAction('edit')

    // ? fill the form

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
      console.log(field, selectedStudentInfos[field])
      setValue(field, selectedStudentInfos[field])
    })

    //?  open the dialog
    setShow(true)
  }

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */
  // !watch if the create student button is toggled

  const addNewStudent = () => {
    setAction('create')

    // ? fill the form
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

    // ? open the dialog
    setShow(true)
  }

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */
  // !use the functions from the parent
  useImperativeHandle(ref, () => ({
    editStudent,
    addNewStudent
  }))

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */

  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
    setValue
  } = useForm()

  /* ******************************** */

  const handleChange = event => {
    const {
      target: { value }
    } = event
    setLanguages(typeof value === 'string' ? value.split(',') : value)
  }

  /* ************************************************** */
  // ! handle submit
  const onSubmit = data => {
    setLoadingButton(true)
    console.log(data)

    if (action == 'edit') {
      // ? handle edit
      const fields = ['first_name', 'last_name', 'email', 'phone', 'gender', 'level_id', 'address', 'birth_date']
      if (data.classe_id) {
        fields.push('classe_id')
      }
      fields.map(field => {
        if (field == 'birth_date') {
          // convert date to a normal date 31-03-2003
          const date = new Date(data[field])
          const day = date.getDate()
          const month = date.getMonth() + 1
          const year = date.getFullYear()
          form.append(field, `${year}-${month}-${day}`)
        } else {
          form.append(field, data[field])
        }
      })

      //? send the data to the server
      const axiosConfig = {
        method: 'POST',
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/students/${selectedStudent.id}`,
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
          props.setSnackType('success')
          props.setSnackMessage('Student infos updated successfully')
          props.setOpen(true)

          const student = res.data.student
          const editedStudents = {}

          // Assign the 'id' to newStudents
          editedStudents.id = student.id

          // You can continue adding other properties as needed
          editedStudents.name = student.user.firstName + ' ' + student.user.lastName
          editedStudents.code = student.user.username // Assuming 'username' serves as the code
          editedStudents.first_name = student.user.firstName
          editedStudents.last_name = student.user.lastName
          editedStudents.level_id = student.year_id // Assuming 'year_id' serves as the level_id
          editedStudents.classe_id = student.classe?.id
          editedStudents.classe = student.classe?.name || 'undefined'
          editedStudents.level = student.classe?.level.name || 'undefined' // Assuming 'year_id' serves as the level
          editedStudents.email = student.user.email
          editedStudents.phone = student.user.phone
          editedStudents.gender = student.user.gender
          editedStudents.address = student.user.address

          // ?update the props.students array with the same data but with the new edited data
          const newStudents = props.students.map(student => {
            if (student.id == selectedStudent.id) {
              return editedStudents
            }

            return student
          })
          props.setStudents(newStudents)
          setShow(false)
        })
        .catch(err => {
          console.log(err)
          props.setSnackType('error')
          props.setSnackMessage(err.response.data.message)
          props.setOpen(true)
        })
        .finally(() => {
          setLoadingButton(false)
        })
    } else if (action == 'create') {
      if (data.classe_id == '') {
        data.classe_id = null
      }
      console.log('data', data)

      // ? handle create

      const fields = ['first_name', 'last_name', 'email', 'phone', 'gender', 'level_id', 'address', 'birth_date']
      if (data.classe_id) {
        fields.push('classe_id')
      }
      fields.map(field => {
        if (field == 'birth_date') {
          // convert date to a normal date 31-03-2003
          const date = new Date(data[field])
          const day = date.getDate()
          const month = date.getMonth() + 1
          const year = date.getFullYear()
          form.append(field, `${year}-${month}-${day}`)
        } else {
          form.append(field, data[field])
        }
      })
      form.append('year_id', Cookies.get('SelectedYear'))

      //? send the data to the server
      const axiosConfig = {
        method: 'POST',
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/students`,
        data: form,
        headers: {
          Authorization: 'Bearer ' + Cookies.get('AccessToken')
        }
      }
      axios(axiosConfig)
        .then(res => {
          props.setSnackType('success')
          props.setSnackMessage('Student added successfully')
          props.setOpen(true)

          const student = res.data.student
          const newStudents = {}

          // Assign the 'id' to newStudents
          newStudents.id = student.id

          // You can continue adding other properties as needed
          newStudents.name = student.user.firstName + ' ' + student.user.lastName
          newStudents.code = student.user.username // Assuming 'username' serves as the code
          newStudents.first_name = student.user.firstName
          newStudents.last_name = student.user.lastName
          newStudents.level_id = student.year_id // Assuming 'year_id' serves as the level_id
          newStudents.classe_id = student.classe?.id
          newStudents.classe = student.classe?.name || 'undefined'
          newStudents.level = student.classe?.level.name || 'undefined' // Assuming 'year_id' serves as the level
          newStudents.email = student.user.email
          newStudents.phone = student.user.phone
          newStudents.gender = student.user.gender
          newStudents.address = student.user.address
          newStudents.birth_date = student.user.birth_date
          props.setStudents([...props.students, newStudents])
          setShow(false)
        })
        .catch(err => {
          props.setSnackType('error')
          props.setSnackMessage(err.response.data.message)
          props.setOpen(true)
        })
        .finally(() => {
          setLoadingButton(false)
        })

      // ? set data in the table
    }

    // ?format states
  }

  /* ************************************************** */
  // custom Error message
  const CustomTextField = ({ field, error, ...rest }) => {
    return <TextField {...field} error={!!error} helperText={error?.message} {...rest} />
  }

  /* ************************************************ */

  return (
    <>
      {show ? (
        <Dialog
          fullWidth
          open={show}
          maxWidth='md'
          scroll='body'
          onClose={() => setShow(false)}
          TransitionComponent={Transition}
          onBackdropClick={() => setShow(false)}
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
              <CustomCloseButton onClick={() => setShow(false)}>
                <Icon icon='tabler:x' fontSize='1.25rem' />
              </CustomCloseButton>
              <Box sx={{ mb: 8, textAlign: 'center' }}>
                <Typography variant='h3' sx={{ mb: 3 }}>
                  {action == 'edit' ? 'Edit student infos' : 'add student infos'}
                </Typography>
              </Box>
              <Grid container spacing={6}>
                {/* first name */}
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='first_name'
                    control={control}
                    rules={{
                      required: 'First name is required',
                      maxLength: { value: 50, message: 'First name cannot exceed 50 characters' },
                      pattern: { value: /^[A-Za-z]+$/, message: 'First name can only contain letters' }
                    }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        error={errors.first_name}
                        fullWidth
                        label='First Name'
                        placeholder='First Name'
                      />
                    )}
                  />
                </Grid>
                {/* last name */}
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='last_name'
                    control={control}
                    rules={{
                      required: 'last name is required',
                      maxLength: { value: 50, message: 'Last name cannot exceed 50 characters' },
                      pattern: { value: /^[A-Za-z]+$/, message: 'Last name can only contain letters' }
                    }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        error={errors.first_name}
                        fullWidth
                        label='Last Name'
                        placeholder='Last Name'
                      />
                    )}
                  />
                </Grid>
                {/* email */}
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='email'
                    control={control}
                    rules={{
                      required: 'email is required',
                      maxLength: { value: 50, message: 'email cannot exceed 50 characters' }
                    }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        error={errors.first_name}
                        fullWidth
                        label='Email'
                        placeholder='Email'
                      />
                    )}
                  />
                </Grid>
                {/* phone */}
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='phone'
                    control={control}
                    rules={{
                      required: 'phone is required',
                      maxLength: { value: 50, message: 'phone cannot exceed 50 characters' }
                    }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        error={errors.first_name}
                        fullWidth
                        label='Phone'
                        placeholder='Phone'
                      />
                    )}
                  />
                </Grid>

                {/* gender */}
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='gender'
                    control={control}
                    rules={{ required: 'gender is required' }}
                    render={({ field: { value, onChange } }) => (
                      <CustomTextField
                        select
                        fullWidth
                        sx={{ mb: 4 }}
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
                {/* birth day */}
                <Grid item sm={6} xs={12}>
                  <DatePickerWrapper>
                    <Controller
                      name='birth_date'
                      control={control}
                      rules={{ required: 'Birth date is required' }}
                      render={({ field: { value, onChange } }) => {
                        // Convert the value to a Date object
                        let dateValue = new Date(value)

                        // If the value is not a valid date, set it to null
                        if (!dateValue) {
                          dateValue = false
                        }

                        return (
                          <DatePicker
                            selected={dateValue instanceof Date && !isNaN(dateValue) ? dateValue : null}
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
                        )
                      }}
                    />
                  </DatePickerWrapper>
                </Grid>
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='classe_id'
                    control={control}
                    rules={{ required: false }}
                    render={({ field: { value, onChange } }) => (
                      <CustomTextField
                        select
                        fullWidth
                        sx={{ mb: 4 }}
                        label='class'
                        defaultValue={action == 'edit' ? selectedStudent['classe_id'] : null}
                        SelectProps={{
                          value: value || '',
                          onChange: e => onChange(e.target.value === '' ? null : e.target.value)
                        }}
                      >
                        <MenuItem disabled value=''>
                          Select class
                        </MenuItem>
                        {props.classes.map((el, i) => {
                          return (
                            <MenuItem key={i} value={el.id}>
                              {el.name}
                            </MenuItem>
                          )
                        })}
                      </CustomTextField>
                    )}
                  />
                </Grid>

                {/* profile */}
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='photo'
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
                          field.onChange(e) // update the form state
                        }}
                      />
                    )}
                  />
                </Grid>
                {/* address */}
                <Grid item sm={12} xs={12}>
                  <Controller
                    name='address'
                    control={control}
                    rules={{
                      required: 'address is required',
                      maxLength: { value: 50, message: 'address cannot exceed 50 characters' }
                    }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        error={errors.address}
                        fullWidth
                        label='Address'
                        placeholder='Address'
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12}>
                  <FormControlLabel
                    control={<Switch defaultChecked />}
                    label='Make this default shipping address'
                    sx={{ '& .MuiFormControlLabel-label': { color: 'text.secondary' } }}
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
              <LoadingButton variant='contained' type='submit' sx={{ mr: 1 }} loading={loadingButton}>
                Submit
              </LoadingButton>
              <Button variant='tonal' color='secondary' onClick={() => setShow(false)}>
                Discard
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      ) : (
        <></>
      )}
      <Card></Card>
    </>
  )
})

export default StudentDialog
