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

// ** Custom Component Import
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Icon Imports
import Icon from 'src/@core/components/icon'
import { Controller, useForm } from 'react-hook-form'
import { TextField } from '@mui/material'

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

const DialogEditUserInfo = () => {
  // ** States
  const [students, setStudents] = useState([])
  const [languages, setLanguages] = useState([]) //

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */
  // ! both actions "state"
  const [show, setShow] = useState(false) // the dialog is opened or not
  const [action, setAction] = useState('edit') // type of the action

  /*
   ! edit elements action "states"
    */
  const [selectedStudent, setSelectedStudent] = useState() // the selected student infos

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */
  // !  watch if the edit button is toggled

  const editStudent = student_id => {
    //  ? get the student infos
    // ? get the array
    const selectedStudentsInfos = students.filter(el => {
      el.id == student_id
    })

    // ? get the single element
    const selectedStudentInfos = selectedStudentsInfos[0]
    setSelectedStudent(selectedStudentInfos)

    // ? set the action to edit
    setAction('edit')

    // ? fill the form
    setValue('firstName', 'default')
    setValue('lastName', 'default')

    //?  open the dialog
    setShow(true)
  }

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */
  // !watch if the create student button is toggled
  const addNewStudent = () => {
    // ? set action to create
    setAction('create')

    // ? fill the form
    const fields = ['firstName', 'lastName', 'email', 'phone', 'classe', 'level', 'address', 'birthDate']
    fields.map(field => {
      setValue(field, '')
    })

    // ? open the dialog
    setShow(true)
  }

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */
  // !format the state in the end of the day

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
  // handle submit
  const onSubmit = data => {
    alert('Form submitted')
    console.log(data)

    if (action == 'edit') {
      // ? handle edit
    } else if (action == 'create') {
      // ? handle create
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
      <Button
        onClick={() => {
          editStudent(1)
        }}
      >
        edit student with id 1
      </Button>

      <Button
        onClick={() => {
          addNewStudent()
        }}
      >
        Create a student
      </Button>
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
                    name='firstName'
                    control={control}
                    rules={{
                      required: 'First name is required',
                      maxLength: { value: 50, message: 'First name cannot exceed 50 characters' },
                      pattern: { value: /^[A-Za-z]+$/, message: 'First name can only contain letters' }
                    }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        error={errors.firstName}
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
                    name='lastName'
                    control={control}
                    rules={{
                      required: 'last name is required',
                      maxLength: { value: 50, message: 'Last name cannot exceed 50 characters' },
                      pattern: { value: /^[A-Za-z]+$/, message: 'Last name can only contain letters' }
                    }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        error={errors.firstName}
                        fullWidth
                        label='Last Name'
                        placeholder='Last Name'
                      />
                    )}
                  />
                </Grid>
                {/* email */}
                <Grid item sm={6} xs={12}>
                  <CustomTextField fullWidth label='Student Email' placeholder='johnDoe@email.com' />
                </Grid>
                {/* phone */}
                <Grid item sm={6} xs={12}>
                  <CustomTextField fullWidth label='Student Phone' placeholder='0688205052' />
                </Grid>

                {/* gender */}
                <Grid item sm={6} xs={12}>
                  <CustomTextField
                    select
                    defaultValue={action == 'edit' ? 'male' : ''}
                    fullWidth
                    id='status-select'
                    label='Gender'
                  >
                    <MenuItem value='male'>male</MenuItem>
                    <MenuItem value='female'>female</MenuItem>
                  </CustomTextField>
                </Grid>
                {/* birth day */}
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='birthDate'
                    control={control}
                    defaultValue={action === 'edit' ? '2003-03-03' : ''}
                    rules={{ required: 'Birth date is required' }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type='date'
                        fullWidth
                        InputLabelProps={{
                          shrink: true
                        }}
                        label='Birth Date'
                        error={!!errors.birthDate}
                        helperText={errors.birthDate?.message}
                      />
                    )}
                  />
                </Grid>
                {/* classe */}
                <Grid item sm={6} xs={12}>
                  <CustomTextField select fullWidth id='status-select' label='Classe'>
                    <MenuItem value='A1'>A1</MenuItem>
                    <MenuItem value='A2'>A2</MenuItem>
                    <MenuItem value='B1'>B1</MenuItem>
                    <MenuItem value='B2'>B2</MenuItem>
                  </CustomTextField>
                </Grid>
                {/* level */}
                <Grid item sm={6} xs={12}>
                  <CustomTextField select fullWidth id='status-select' label='Classe'>
                    <MenuItem value='A'>A</MenuItem>
                    <MenuItem value='B'>B</MenuItem>
                  </CustomTextField>
                </Grid>
                {/* profile */}
                <Grid item sm={6} xs={12}>
                  <Controller
                    name='profileImage'
                    control={control}
                    defaultValue=''
                    rules={{ required: 'Profile image is required' }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type='file'
                        fullWidth
                        InputLabelProps={{
                          shrink: true
                        }}
                        label='Profile Image'
                        error={!!errors.profileImage}
                        helperText={errors.profileImage?.message}
                      />
                    )}
                  />
                </Grid>
                {/* profile */}
                <Grid item sm={6} xs={12}>
                  <CustomTextField fullWidth label='Address' placeholder='lot nakhil bc 12' />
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
              <Button variant='contained' type='submit' sx={{ mr: 1 }}>
                Submit
              </Button>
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
}

export default DialogEditUserInfo
