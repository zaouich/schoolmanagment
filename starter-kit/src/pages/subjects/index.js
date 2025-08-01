import { setRef } from '@fullcalendar/core/internal'
import { Icon } from '@iconify/react'
import {
  Select,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
  IconButton,
  DialogContentText
} from '@mui/material'
import { Stack, styled } from '@mui/system'
import { DataGrid } from '@mui/x-data-grid'
import axios from 'axios'
import Cookies from 'js-cookie'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import OptionsMenu from 'src/@core/components/option-menu'
import Snack from '../absences/Snack'

const Subjects = () => {
  // general
  const serverSideUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`
  const AccessToken = Cookies.get('AccessToken')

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

  // !top buttons
  const [selectedRows, setSelectedRows] = useState([])

  const topButtons = (
    <>
      <Grid container sm={12} justifyContent={'flex-end'} mb={2}>
        <Stack direction={'row'} spacing={2}>
          <Button
            onClick={() => {
              setOpenCreateSubjectDialog(true)
            }}
            variant='contained'
            color='primary'
            endIcon={<Icon fontSize='1.125rem' icon='mi:add' />}
          >
            Create
          </Button>
          <Button
            disabled={selectedRows.length > 0 ? false : true}
            variant='contained'
            color='error'
            endIcon={<Icon fontSize='1.125rem' icon='mi:delete' />}
            onClick={() => {
              setOpenConfirmDeleteDialog({
                open: true,
                type: 'removeSubject',
                subject_ids: selectedRows,
                level_id: null,
                row: null
              })
            }}
          >
            Delete
          </Button>
        </Stack>
      </Grid>
    </>
  )

  //  ! errors :
  const [openSnackMessage, setOpenSnackMessage] = useState(false)
  const [snackType, setSnackType] = useState('success')
  const [snackMessage, setSnackMessage] = useState('success')

  //!data of levels
  const [levels, setLevels] = useState([{}])
  useEffect(() => {
    const levelsConfig = {
      method: 'GET',
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/levels`,
      headers: {
        Authorization: `Bearer ${Cookies.get('AccessToken')}`
      }
    }
    axios(levelsConfig)
      .then(res => {
        setLevels(
          res.data.map(el => {
            return {
              level_name: el.name,
              level_id: el.id
            }
          })
        )
      })
      .finally(() => setLoading(false))
  }, [])

  // ! data of the level subject table
  const [refresh, setRefresh] = useState(false)
  const [loading, setLoading] = useState(true)
  const [levelSubject, setLevelSubject] = useState([])

  useEffect(() => {
    const levelSubjectConfig = {
      url: `${serverSideUrl}/levelsSubjects`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${AccessToken}`
      }
    }
    axios(levelSubjectConfig).then(res => {
      setLevelSubject(res.data)
    })
  }, [refresh, setRefresh])

  // ? data grid config

  // * rows
  const levelSubjectRows = levelSubject.map(el => {
    return {
      id: el.subject.id,
      subjectName: el.subject.name,
      levels: el.subject.level_subjects
        .map(level => {
          return level.level.name
        })
        .join(' - ')
    }
  })

  // * columns
  const levelSubjectColumn = [
    {
      field: 'subjectName',
      headerName: 'Name',
      minWidth: 220
    },
    {
      field: 'levels',
      headerName: 'Levels',
      flex: 0.1
    },
    {
      field: 'actions',
      headerName: 'actions',
      flex: 0.1,
      renderCell: params => (
        <OptionsMenu setSelectedItem={setSelectedItem} id={params.id} options={['teacher', 'edit', 'delete']} />
      )
    }
  ]

  // * start data grid

  const levelSubjectDataGrid = (
    <>
      <DataGrid
        loading={loading}
        rows={levelSubjectRows}
        columns={levelSubjectColumn}
        pagination
        checkboxSelection
        disableRowSelectionOnClick
        autoHeight
        onRowSelectionModelChange={newSelection => {
          setSelectedRows(newSelection)
        }}
      />
    </>
  )

  // ! handle actions from the actions menus
  const [selectedItem, setSelectedItem] = useState()
  useEffect(() => {
    if (selectedItem && selectedItem.action == 'edit') {
      // get the levels from the selected item along with the coff
      const selectedSubject = levelSubject.find(el => {
        return el.subject.id == selectedItem.id
      })

      const levels = selectedSubject.subject.level_subjects.map(el => {
        return {
          id: el.level.id,
          name: el.level.name,
          coefficient: el.level.coefficient,
          number_exams_in_first_semester: el.number_exams_in_first_semester,
          number_exams_in_second_semester: el.number_exams_in_second_semester
        }
      })
      console.clear()
      console.log('editedTableRow', levels)
      setEditTableRows(levels)
    } else if (selectedItem && selectedItem.action == 'delete') {
      setOpenConfirmDeleteDialog({
        open: true,
        type: 'removeSubject',
        subject_ids: [selectedItem.id],
        level_id: null,
        row: null
      })
    }
  }, [selectedItem])

  // ! edit dialog
  //* edit dialog table
  const [editTableRows, setEditTableRows] = useState([])
  const [openCreateForm, setOpenCreateForm] = useState(false)

  const [levelToAssign, setLevelToAssign] = useState('')

  const { control, setValue, handleSubmit } = useForm()

  const [buttonsAction, setButtonsAction] = useState()

  const [openConfirmDeleteDialog, setOpenConfirmDeleteDialog] = useState({
    open: false,
    type: null, // removeAssignment or removeSubject
    subject_ids: [1, 2],
    level_id: null,
    row: null
  })

  const editTableColumn = [
    {
      field: 'name',
      headerName: 'Level',
      minWidth: 220
    },
    {
      field: 'coefficient',
      headerName: 'Coefficient',
      flex: 0.1
    },
    { field: 'number_exams_in_first_semester', headerName: 'N exams S1', flex: 0.1 },
    { field: 'number_exams_in_second_semester', headerName: 'N exams S2', flex: 0.1 },
    {
      field: 'action',
      headerName: 'Action',
      flex: 0.1,
      renderCell: row => (
        <Button
          color='error'
          onClick={() => {
            /*  */
            const level_id = row.row.id
            const subject_id = selectedItem.id
            setOpenConfirmDeleteDialog({
              open: true,
              type: 'removeAssignment',
              subject_ids: [subject_id],
              level_id: level_id,
              row
            })
          }}
        >
          {'Delete'}
        </Button>
      )
    }
  ]

  // ! create dialog
  const [openCreateSubjectDialog, setOpenCreateSubjectDialog] = useState(false)

  const createDialog = (
    <>
      <>
        <Dialog
          open={openCreateSubjectDialog}
          scroll='body'
          maxWidth='md'
          sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
        >
          <DialogTitle>Create new subject</DialogTitle>
          <DialogContent>
            <form
              onSubmit={handleSubmit(data => {
                const categoryConfig = {
                  url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subjects`,
                  method: 'POST',
                  headers: {
                    Authorization: `Bearer ${Cookies.get('AccessToken')}`
                  },
                  data: { name: data.name }
                }
                axios(categoryConfig)
                  .then(res => {
                    setRefresh(!refresh)
                    setOpenCreateSubjectDialog(false)
                    setOpenSnackMessage(true)
                    setSnackType('success')
                    setSnackMessage('created successfully')
                  })
                  .catch(err => {
                    console.log(err)
                    setOpenSnackMessage(true)
                    setSnackType('error')
                    setSnackMessage(err.response.data.message)
                  })
              })}
            >
              <Controller
                name='name'
                control={control}
                rules={{
                  required: 'please enter the subject name'
                }}
                render={({ field: { onChange, value }, fieldState: { error } }) => (
                  <TextField
                    value={value}
                    fullWidth
                    label='subject name'
                    onChange={onChange}
                    error={!!error}
                    helperText={error ? error.message : null}
                  />
                )}
              />
              <Button
                type='submit'
                variant='contained'
                color='primary'
                style={{
                  marginTop: '9px'
                }}
              >
                Create
              </Button>
            </form>
            <CustomCloseButton
              onClick={() => {
                setOpenCreateSubjectDialog(false)
              }}
            >
              <Icon icon='tabler:x' fontSize='1.25rem' />
            </CustomCloseButton>
          </DialogContent>
        </Dialog>
      </>
    </>
  )

  const editDialog = (
    <Dialog
      open={selectedItem && selectedItem.action == 'edit'}
      fullWidth
      scroll='body'
      maxWidth='md'
      sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
    >
      <form
        onSubmit={handleSubmit(data => {
          data.subject_id = selectedItem.id
          if (buttonsAction == 'create') {
            const axiosConfig = {
              url: `${serverSideUrl}/levelsSubjects`,
              method: 'POST',
              headers: {
                Authorization: `Bearer ${AccessToken}`
              },
              data
            }
            axios(axiosConfig)
              .then(res => {
                const levelName = levels.find(el => {
                  return el.level_id == res.data.levelSubject.level_id
                }).level_name

                // push to the table
                setEditTableRows([
                  ...editTableRows,
                  {
                    id: res.data.levelSubject.level_id,
                    name: levelName,
                    coefficient: res.data.levelSubject.coefficient,
                    number_exams_in_first_semester: res.data.levelSubject.number_exams_in_first_semester,
                    number_exams_in_second_semester: res.data.levelSubject.number_exams_in_second_semester
                  }
                ])

                // toast success
                setSnackMessage(`Level assigned successfully`)
                setSnackType('success')
                setOpenSnackMessage(true)

                // disable the form

                console.log(res.data)
              })
              .catch(err => {
                console.log('err', err)
                setSnackMessage(err.response.data.message)
                setSnackType('error')
                setOpenSnackMessage(true)
              })
              .finally(() => {
                setRefresh(!refresh)
                setOpenCreateForm(false)
              })
          }
        })}
      >
        <DialogTitle>Edit the subject</DialogTitle>
        <DialogContent>
          <CustomCloseButton
            onClick={() => {
              setSelectedItem(null)
              setRefresh(true)
              setOpenCreateForm(false)
            }}
          >
            <Icon icon='tabler:x' fontSize='1.25rem' />
          </CustomCloseButton>
          <DataGrid rows={editTableRows} columns={editTableColumn} autoHeight />
          <Grid
            container
            sm={12}
            columnSpacing={2}
            rowSpacing={2}
            style={{
              display: openCreateForm ? 'flex' : 'none'
            }}
          >
            {/* start create form */}
            <Grid item xs={12} sm={6}>
              <Controller
                name='level_id'
                defaultValue={levelToAssign}
                rules={{
                  required: 'please select a level'
                }}
                control={control}
                render={({ field: { onChange, value }, fieldState: { error } }) => (
                  <Select
                    value={levelToAssign}
                    onChange={e => {
                      onChange(e.target.value)
                      setLevelToAssign(e.target.value)
                    }}
                    fullWidth
                    displayEmpty
                    size='small'
                    error={!!error}
                    helperText={error ? error.message : null}
                  >
                    <MenuItem value='' selected>
                      <em>Select Level</em>
                    </MenuItem>
                    {levels.map((el, i) => {
                      return (
                        <MenuItem key={i} value={el.level_id}>
                          {el.level_name}
                        </MenuItem>
                      )
                    })}
                  </Select>
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name='coefficient'
                rules={{
                  required: 'please select coefficient'
                }}
                control={control}
                render={({ field: { onChange, value }, fieldState: { error } }) => (
                  <TextField
                    onChange={e => {
                      onChange(e.target.value)
                    }}
                    placeholder='coff'
                    type='number'
                    fullWidth
                    size='small'
                    error={!!error}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name='number_exams_in_first_semester'
                rules={{
                  required: true
                }}
                control={control}
                render={({ field: { onChange, value }, fieldState: { error } }) => (
                  <TextField
                    onChange={e => {
                      onChange(e.target.value)
                    }}
                    placeholder='number of exams in 1fst semester'
                    type='number'
                    fullWidth
                    size='small'
                    error={!!error}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name='number_exams_in_second_semester'
                rules={{
                  required: true
                }}
                control={control}
                render={({ field: { onChange, value }, fieldState: { error } }) => (
                  <TextField
                    onChange={e => {
                      onChange(e.target.value)
                    }}
                    placeholder='number of exams in 2nd  semester'
                    type='number'
                    fullWidth
                    size='small'
                    error={!!error}
                  />
                )}
              />
            </Grid>
          </Grid>
          <DialogActions>
            <Stack direction={'row'} spacing={2}>
              <Button
                variant='contained'
                color='warning'
                onClick={() => {
                  setSelectedItem()
                }}
              >
                cancel
              </Button>
              <Button
                variant='contained'
                color='primary'
                onClick={() => {
                  if (openCreateForm) {
                    setButtonsAction()
                    setOpenCreateForm(false)
                  } else {
                    setButtonsAction('create')
                    setOpenCreateForm(true)
                  }
                }}
              >
                {openCreateForm ? 'Close form' : 'Create'}
              </Button>
              <Button type='submit' variant='contained' color='success' disabled={!openCreateForm}>
                Done
              </Button>
            </Stack>
          </DialogActions>
        </DialogContent>
      </form>
    </Dialog>
  )

  const confirmDeleteDialog = (
    <Dialog
      open={openConfirmDeleteDialog.open}
      aria-labelledby='alert-dialog-title'
      aria-describedby='alert-dialog-description'
    >
      <DialogTitle id='alert-dialog-title'>
        Delete {openConfirmDeleteDialog.subject_ids.length > 1 ? 'items' : 'item'}
      </DialogTitle>
      <DialogContent>
        <DialogContentText id='alert-dialog-description'>
          Are you sure you want to delete the {openConfirmDeleteDialog.subject_ids.length > 1 ? 'items' : 'item'}{' '}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button
          variant='contained'
          color='primary'
          onClick={() => {
            setOpenConfirmDeleteDialog({
              open: false,
              type: null,
              subject_ids: [],
              level_id: null,
              row: null
            })
          }}
        >
          cancel
        </Button>
        <Button
          variant='contained'
          color='error'
          autoFocus
          onClick={() => {
            if (openConfirmDeleteDialog.type == 'removeAssignment') {
              const axiosConfig = {
                url: `${serverSideUrl}/levelsSubjects`,
                method: 'DELETE',
                headers: {
                  Authorization: `Bearer ${AccessToken}`
                },
                data: {
                  level_id: openConfirmDeleteDialog.level_id,
                  subject_id: openConfirmDeleteDialog.subject_ids[0]
                }
              }
              axios(axiosConfig)
                .then(res => {
                  const new_ = editTableRows.filter(el => {
                    return el.id != openConfirmDeleteDialog.row.id
                  })
                  setEditTableRows(new_)
                  setSnackMessage(`assignment removed successfully`)
                  setSnackType('success')
                  setOpenSnackMessage(true)
                })
                .catch(err => {
                  console.log(err)
                  alert('error' + err.response.data.message)
                })
                .finally(() => {
                  setRefresh(!refresh)
                  setOpenConfirmDeleteDialog({
                    open: false,
                    type: null,
                    subject_ids: [],
                    level_id: null,
                    row: null
                  })
                })
            } else if (openConfirmDeleteDialog.type == 'removeSubject') {
              openConfirmDeleteDialog.subject_ids.map(el => {
                console.log(el)

                const axiosConfig = {
                  url: `${serverSideUrl}/subjects/${el}`,
                  method: 'DELETE',
                  headers: {
                    Authorization: `Bearer ${AccessToken}`
                  }
                }
                axios(axiosConfig)
                  .then(res => {
                    toast(`${res.data.message}`, {
                      duration: 4000,
                      position: 'top-center',

                      // Styling
                      style: {
                        backgroundColor: '#23AF62',
                        color: '#fff'
                      },

                      // Aria
                      ariaProps: {
                        role: 'status',
                        'aria-live': 'polite'
                      }
                    })
                  })
                  .catch(err => {
                    toast(`${err.response.data.message}`, {
                      duration: 4000,
                      position: 'top-center',

                      // Styling
                      style: {
                        backgroundColor: '#CE4A4B',
                        color: '#fff'
                      },
                      className: '',

                      // Aria
                      ariaProps: {
                        role: 'status',
                        'aria-live': 'polite'
                      }
                    })
                  })
              })
              setRefresh(!refresh)
              setOpenConfirmDeleteDialog({
                open: false,
                type: null,
                subject_ids: [],
                level_id: null,
                row: null
              })
            }
          }}
        >
          delete
        </Button>
      </DialogActions>
    </Dialog>
  )

  return (
    <>
      {/* start levelSubjectDataGrid */}
      {topButtons}
      {createDialog}
      {levelSubjectDataGrid}
      {editDialog}
      {confirmDeleteDialog}
      <Snack open={openSnackMessage} setOpen={setOpenSnackMessage} snackType={snackType} snackMessage={snackMessage} />
    </>
  )
}

export default Subjects
