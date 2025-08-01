import React, { useState, useEffect, forwardRef } from 'react'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import { styled } from '@mui/material/styles'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import Fade from '@mui/material/Fade'
import Divider from '@mui/material/Divider'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import {
  Card,
  Typography,
  Grid,
  Button,
  MenuItem,
  FormControl,
  Select,
  DialogActions,
  CircularProgress
} from '@mui/material'

// ** Icon Imports
import Icon from 'src/@core/components/icon'
import Cookies from 'js-cookie'
import axios from 'axios'
import Snack from './Snack'
import { gridColumnsTotalWidthSelector } from '@mui/x-data-grid'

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

const timeOptions = [
  '01:00:00',
  '02:00:00',
  '03:00:00',
  '04:00:00',
  '05:00:00',
  '06:00:00',
  '07:00:00',
  '08:00:00',
  '09:00:00',
  '10:00:00',
  '11:00:00',
  '12:00:00',
  '13:00:00',
  '14:00:00',
  '15:00:00',
  '16:00:00',
  '17:00:00',
  '18:00:00',
  '19:00:00',
  '20:00:00',
  '21:00:00',
  '22:00:00',
  '23:00:00'
]

const EditAbsences = props => {
  const { handleEditAbsences, handleClose } = props
  const [studentsName, setStudentsName] = useState([])
  const [subjectsName, setSubjectsName] = useState([])
  const [absences, setAbsences] = useState([])
  const [updatedAbsences, setUpdatedAbsences] = useState([])
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [updateLoading, setUpdateLoading] = useState(false)
  // snack states
  const [open, setOpen] = useState(false)
  const [snackMessage, setSnackMessage] = useState(null)
  const [snackType, setSnackType] = useState(null)

  useEffect(() => {
    const data = props.data.data?.absences || []
    setAbsences(data)
    setUpdatedAbsences(data)
  }, [props.data.data, updateLoading])

  const handleDeleteOne = async id => {
    if (id) {
      setDeleteLoading(true)
      const accessToken = Cookies.get('AccessToken')

      await axios.delete(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/absences/${id}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      })

      setAbsences(prevAbsences => {
        for (let i = prevAbsences.length - 1; i >= 0; i--) {
          if (prevAbsences[i].id === id) {
            prevAbsences.splice(i, 1)
          }
        }
        return prevAbsences
      })

      handleEditAbsences()

      if (absences.length === 0) {
        handleClose()
      }
      setDeleteLoading(false)
    }
  }

  const handleUpdateAll = async () => {
    setUpdateLoading(true)
    const UpdatedData = []
    updatedAbsences.forEach(e => {
      const absence = absences.find(a => a.id === e.id)
      console.log(absence)
      const type = e.type === 'justified' ? absence.type : e.type
      UpdatedData.push({
        id: e.id,
        from: e.from,
        to: e.to,
        type: type,
        subject_id: e.subject_id,
        is_justified: e.type === 'justified' ? 1 : 0
      })
    })

    try {
      const accessToken = Cookies.get('AccessToken')

      await Promise.all(
        UpdatedData.map(async e => {
          await axios.put(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/absences/${e.id}`,
            {
              type: e.type,
              is_justified: e.is_justified,
              from: e.from,
              to: e.to,
              subject_id: e.subject_id
            },
            {
              headers: {
                Authorization: `Bearer ${accessToken}`
              }
            }
          )
        })
      )

      handleEditAbsences()
      handleClose()
      setOpen(true)
      setSnackType('success')
      setSnackMessage('Absences updated successfully!')
      setUpdateLoading(false)
    } catch (error) {
      setUpdateLoading(false)
      setOpen(true)
      setSnackType('error')
      setSnackMessage(error.message)
    }
  }

  const handleTableChange = (id, field, value) => {
    const updatedData = updatedAbsences.map(absence => {
      if (absence.id === id) {
        return { ...absence, [field]: value }
      }
      return absence
    })
    setUpdatedAbsences(updatedData)
  }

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
        if (props.data.data) {
          const response = await axios.get(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/students?year_id=${currentYear.data[0].id}&class=${props.data.data.classe_id}`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`
              }
            }
          )
          const subjectsData = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subjects`, {
            headers: {
              Authorization: `Bearer ${accessToken}`
            }
          })
          const dataName = []
          response.data.map(e => dataName.push({ id: e.id, name: e.user.lastName + ' ' + e.user.firstName }))
          setStudentsName(dataName)
          setSubjectsName(subjectsData.data)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      }
    }

    fetchData()
  }, [props.data.data])

  return (
    <>
      <Dialog
        fullWidth
        open={props.show}
        maxWidth='md'
        scroll='body'
        TransitionComponent={Transition}
        onClose={props.handleClose}
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogContent
          sx={{
            pb: theme => `${theme.spacing(8)} !important`,
            px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
            pt: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
          }}
        >
          <CustomCloseButton onClick={props.handleClose}>
            <Icon icon='tabler:x' fontSize='1.25rem' />
          </CustomCloseButton>
          <Box sx={{ mb: 8, textAlign: 'center' }}>
            <Typography variant='h3' sx={{ mb: 3 }}>
              Edit Absences
            </Typography>
          </Box>
          <Divider sx={{ mb: '40px !important' }} />
          <Card sx={{ mb: '30px !important', p: '20px', pb: '5px' }} variant='outlined'>
            <Grid container spacing={2} alignItems='center' sx={{ justifyContent: 'center' }}>
              <Grid item xs={12} sm={4}>
                <Typography
                  variant='h6'
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}
                >
                  <Icon icon='eos-icons:storage-class' style={{ marginRight: '0.5rem' }} />
                  <b style={{ marginRight: '0.5rem' }}>Class : </b>
                  {props.data.data?.absences[0]?.classe?.name}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography
                  variant='h6'
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}
                >
                  <Icon icon='uiw:date' style={{ marginRight: '0.5rem' }} />
                  <b style={{ marginRight: '0.5rem' }}>Date : </b>
                  {props.data.data?.date}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography
                  variant='h6'
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}
                >
                  <Icon icon='mdi:fraction-one-half' style={{ marginRight: '0.5rem' }} />
                  <b style={{ marginRight: '0.5rem' }}>Semester : </b>
                  {props.data.data?.semester}
                </Typography>
              </Grid>
            </Grid>
          </Card>
          <Card variant='outlined'>
            <TableContainer>
              <Table stickyHeader style={{ width: '100%' }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Student</TableCell>
                    <TableCell>From</TableCell>
                    <TableCell>To</TableCell>
                    <TableCell>Subject</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Delete</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {absences.length > 0 ? (
                    absences.map(e => (
                      <TableRow key={e.id}>
                        <TableCell>{e.student.user.lastName + ' ' + e.student.user.firstName}</TableCell>
                        <TableCell>
                          <FormControl style={{ width: 75, overflow: 'hidden' }} variant='standard'>
                            <Select
                              sx={{ fontSize: '12px' }}
                              labelId='demo-simple-select-label'
                              id='demo-simple-select'
                              defaultValue='default'
                              MenuProps={{
                                PaperProps: {
                                  style: {
                                    maxHeight: 160
                                  }
                                }
                              }}
                              onChange={event => handleTableChange(e.id, 'from', event.target.value)}
                            >
                              <MenuItem sx={{ fontSize: '12px' }} value='default'>
                                {e.from}
                              </MenuItem>
                              {timeOptions.map((time, index) => (
                                <MenuItem key={index} sx={{ fontSize: '12px' }} value={time}>
                                  {time}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </TableCell>
                        <TableCell>
                          <FormControl style={{ width: 75, overflow: 'hidden' }} variant='standard'>
                            <Select
                              sx={{ fontSize: '12px' }}
                              labelId='demo-simple-select-label'
                              id='demo-simple-select'
                              defaultValue='default'
                              MenuProps={{
                                PaperProps: {
                                  style: {
                                    maxHeight: 160
                                  }
                                }
                              }}
                              onChange={event => handleTableChange(e.id, 'to', event.target.value)}
                            >
                              <MenuItem sx={{ fontSize: '12px' }} value='default'>
                                {e.to}
                              </MenuItem>
                              {timeOptions.map((time, index) => (
                                <MenuItem key={index} sx={{ fontSize: '12px' }} value={time}>
                                  {time}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </TableCell>
                        <TableCell>
                          <FormControl style={{ width: 75, overflow: 'hidden' }} variant='standard'>
                            <Select
                              sx={{ fontSize: '12px' }}
                              labelId='demo-simple-select-label'
                              id='demo-simple-select'
                              defaultValue={e.subject_id}
                              onChange={event => handleTableChange(e.id, 'subject_id', event.target.value)}
                            >
                              <MenuItem sx={{ fontSize: '12px' }} value={e.subject_id}>
                                {e.subject.name}
                              </MenuItem>
                              {subjectsName
                                .filter(el => el.id != e.subject.id)
                                .map(value => (
                                  <MenuItem key={value.id} sx={{ fontSize: '12px' }} value={value.id}>
                                    {value.name}
                                  </MenuItem>
                                ))}
                            </Select>
                          </FormControl>
                        </TableCell>
                        <TableCell>
                          <FormControl style={{ width: 75, overflow: 'hidden' }} variant='standard'>
                            <Select
                              sx={{ fontSize: '12px' }}
                              labelId='demo-simple-select-label'
                              id='demo-simple-select'
                              defaultValue='default'
                              onChange={event => handleTableChange(e.id, 'type', event.target.value)}
                            >
                              <MenuItem sx={{ fontSize: '12px' }} value='default'>
                                {e.is_justified == 1 ? 'justified' : e.type}
                              </MenuItem>
                              {['justified', 'absence', 'delay']
                                .filter(el => el != `${e.is_justified == 1 ? 'justified' : e.type}`)
                                .map((value, index) => (
                                  <MenuItem key={index} sx={{ fontSize: '12px' }} value={value}>
                                    {value}
                                  </MenuItem>
                                ))}
                            </Select>
                          </FormControl>
                        </TableCell>
                        <TableCell>
                          <IconButton
                            sx={{ ml: 4 }}
                            aria-label='delete'
                            size={'small'}
                            variant='filled'
                            color='error'
                            onClick={() => handleDeleteOne(e.id)}
                            disabled={deleteLoading}
                          >
                            {deleteLoading == true ? (
                              <CircularProgress size={18} />
                            ) : (
                              <Icon icon='mi:delete' width='18' height='18' />
                            )}
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <CircularProgress size={18} /> Please wait...
                      </TableCell>
                    </TableRow>
                  )}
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
            disabled={updateLoading}
            variant='contained'
            color='success'
            sx={{ mr: 1, width: 100 }}
            onClick={handleUpdateAll}
          >
            {updateLoading == true ? <CircularProgress size={18} /> : 'Update'}
          </Button>
          <Button variant='contained' color='error' sx={{ mr: 1 }}>
            Delete All
          </Button>
          <Button color='warning' variant='contained' onClick={props.handleClose}>
            Cancel
          </Button>
        </DialogActions>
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

export default EditAbsences
