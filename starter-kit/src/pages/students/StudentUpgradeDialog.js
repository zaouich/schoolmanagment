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
import { useImperativeHandle } from 'react'
import Cookies from 'js-cookie'
import axios from 'axios'
import { set } from 'nprogress'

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

const StudentUpgradeDialog = forwardRef((props, ref) => {
  const [students, setStudents] = useState([])
  const [selectedType, setSelectedType] = useState('nextYear')
  const [selectedClass, setSelectedClass] = useState({})
  const form = new FormData()
  useEffect(() => {
    setStudents(props.students)
  }, [props.students, students.length])

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */
  // ! both actions "state"
  const [show, setShow] = useState(false) // the dialog is opened or not  (from the props)

  /*
   ! edit elements action "states"
    */
  const [selectedStudent, setSelectedStudent] = useState({}) // the selected student infos  (from the props)

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */
  // ! watch the upgrade button
  const showUpgradeDialog = student_id => {
    setStudents(students.find(el => el.id == student_id))
    setSelectedStudent(students.find(el => el.id == student_id))
    setShow(true)
  }
  useImperativeHandle(ref, () => ({
    showUpgradeDialog
  }))

  /* $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$ */

  const onSubmit = data => {
    if (data.type === 'toNull') {
      form.append('upgradeType', 'toNull')
      form.append('new_classe_id', 1)
    } else if (data.type === 'nextYear') {
      form.append('new_classe_id', data.classe_id)
      form.append('upgradeType', 'nextYear')
    }
    form.append('app_current_year', Cookies.get('SelectedYear'))
    console.log(Array.from(form.entries()))
    var data_ = {}
    if (data.type === 'toNull') {
      data_ = {
        upgradeType: data.type,
        app_current_year: Cookies.get('SelectedYear')
      }
    } else {
      data_ = {
        new_classe_id: data.classe_id,
        upgradeType: data.type,
        app_current_year: Cookies.get('SelectedYear')
      }
    }

    const axiosConfig = {
      method: 'PATCH',
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/students/${selectedStudent.id}`,
      headers: {
        Authorization: `Bearer ${Cookies.get('AccessToken')}`
      },
      data: data_
    }
    console.log(axiosConfig.url)
    axios(axiosConfig)
      .then(res => {
        props.setSnackType('success')
        props.setSnackMessage('Student infos updated successfully')
        props.setOpen(true)
      })
      .catch(err => {
        console.log(err)
        props.setSnackType('error')
        props.setSnackMessage(err.response.data.message)
        props.setOpen(true)
        setShow(false)
      })

    // get the form data
  }

  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
    setValue
  } = useForm()

  return (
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
              Upgrade student
            </Typography>
          </Box>
          {/* type */}
          <Grid item sm={6} xs={12}>
            <Controller
              name='type'
              control={control}
              rules={{ required: 'type is required' }}
              render={({ field: { value, onChange } }) => (
                <CustomTextField
                  select
                  fullWidth
                  sx={{ mb: 4 }}
                  label='Type'
                  error={Boolean(errors.type)}
                  {...(errors.gender && { helperText: errors.type.message })}
                  SelectProps={{
                    value: value || 'default',
                    onChange: e => {
                      setSelectedType(e.target.value)
                      if (e.target.value === 'toNull') {
                        setValue('classe_id', null)
                      }
                      onChange(e)
                    }
                  }}
                >
                  <MenuItem value='default' disabled>
                    Select type of upgrade
                  </MenuItem>
                  <MenuItem value='nextYear'>
                    {`success
                    (if the student has succeeded)
                  `}{' '}
                  </MenuItem>
                  <MenuItem value='toNull'>{`remove (if you want to remove a student just from the current year)`}</MenuItem>
                </CustomTextField>
              )}
            />
          </Grid>
          {/* classe */}
          <Grid item sm={6} xs={12}>
            <Controller
              name='classe_id'
              control={control}
              rules={{ required: selectedType === 'toNull' ? false : 'class is required' }}
              render={({ field: { value, onChange } }) => (
                <CustomTextField
                  select
                  fullWidth
                  disabled={selectedType === 'toNull' ? true : false}
                  sx={{ mb: 4 }}
                  label='class'
                  error={Boolean(errors.classe_id)}
                  defaultValue={selectedStudent['classe_id']}
                  {...(errors.gender && { helperText: errors.classe_id.message })}
                  SelectProps={{
                    value: value || 'default',
                    onChange: e => {
                      setSelectedClass(e.target.value)
                      onChange(e)
                    }
                  }}
                >
                  <MenuItem value='default' disabled>
                    Select new class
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
  )
})

export default StudentUpgradeDialog
