import {
  Button,
  Card,
  CardHeader,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  TextField,
  dialogActionsClasses
} from '@mui/material'
import { Box, Stack } from '@mui/system'
import { DataGrid } from '@mui/x-data-grid'
import { useEffect, useRef, useState } from 'react'
import OptionsMenu from 'src/@core/components/option-menu'
import { Icon } from '@iconify/react'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import Cookies from 'js-cookie'
import axios from 'axios'
import styled from '@emotion/styled'
import { Controller, useForm } from 'react-hook-form'
import Snack from '../components/Snack'
import { useSelector } from 'react-redux'
import toast, { Toaster } from 'react-hot-toast'

// ? icons

const Classes = () => {
  const [loading, setLoading] = useState(true)
  const [studentsLoading, setStudentsLoading] = useState(true)

  // ! handle the action option Menu
  const [selectedItem, setSelectedItem] = useState()
  useEffect(() => {
    if (selectedItem && selectedItem.action == 'update') {
      handleEditAction(selectedItem.id)
    }
    if (selectedItem && selectedItem.action == 'delete') {
      /* handleDeleteOneAction(selectedItem.id) */
      setDeleteConfirmationDialog({
        open: true,
        type: 'deleteOne',
        item: selectedItem.id
      })
    }
    if (selectedItem && selectedItem.action == 'upgrade') {
      handleUpgradeAction()
    }
  }, [selectedItem])

  // ! messages
  const [snackOpen, setSnackOpen] = useState(false)

  const [message, setMessage] = useState([])
  useEffect(() => {
    if (message.length > 0) {
      // open the snack
      setSnackOpen(true)
    }
  }, [message])

  // ? multi messages
  const [toastersOpen, setToastersOpen] = useState(false)
  const [messages, setMessages] = useState([])
  useEffect(() => {
    if (message.length > 0) {
      // open the snack
      setToastersOpen(true)
    }
  }, [messages])

  // ! styles
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'))

  // ! data of the classes
  const [data, setData] = useState([])

  const classesConfig = {
    method: 'GET',
    url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/classes`,
    headers: {
      Authorization: `Bearer ${Cookies.get('AccessToken')}`
    }
  }
  useEffect(() => {
    axios(classesConfig)
      .then(res => {
        const classes = res.data.map(el => {
          return {
            id: el.id,
            name: el.name,
            level: el.level.name,
            level_id: el.level.id,
            category: el.level.category,
            students: el.students
          }
        })
        setData(classes)
        setFilteredData(classes)
      })
      .then(() => {
        setLoading(false)
      })
  }, [])

  // ! data of levels
  const [levels, setLevels] = useState([{}])
  useEffect(() => {
    const levelsConfig = {
      method: 'GET',
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/levels`,
      headers: {
        Authorization: `Bearer ${Cookies.get('AccessToken')}`
      }
    }
    axios(levelsConfig).then(res => {
      setLevels(
        res.data.map(el => {
          return {
            level_name: el.name,
            level_id: el.id
          }
        })
      )
    })
  }, [])

  // ! data of students
  // ? get students form history*
  const [studentsHistory, setStudentsHistory] = useState([])

  const [studentsRowsData, setStudentsRowsData] = useState([])

  const studentsColumns = [
    { field: 'name', headerName: 'Name', minWidth: 220 },
    { field: 'code', headerName: 'Code', flex: 0.1 }
  ]
  useEffect(() => {
    if (selectedItem && selectedItem.action == 'upgrade') {
      const classe = data.find(el => {
        return el.id == selectedItem.id
      })

      // get the students of slected classe
      const students = classe.students // push to this

      const studentsHistoryConfig = {
        method: 'GET',
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/classes/${selectedItem.id}/studentsHistory/`,
        params: {
          year_id: Cookies.get('SelectedYear')
        },
        headers: {
          Authorization: `Bearer ${Cookies.get('AccessToken')}`
        }
      }
      axios(studentsHistoryConfig)
        .then(res => {
          const historyStudents = []
          res.data.forEach(el => {
            historyStudents.push({
              id: el.student.id,
              name: el.student.user.firstName + ' ' + el.student.user.lastName,
              code: el.student.user.username
            })
          })
          setStudentsHistory(historyStudents)

          // format the students result
          const result = []
          students?.map(student => {
            if (student.year_id == Cookies.get('SelectedYear')) {
              result.push({
                id: student.id,
                name: student.user.firstName + ' ' + student.user.lastName,
                code: student.user.username
              })
            }
          })
          console.log(result)
          setStudentsRowsData([...result, ...historyStudents])
          setFilteredStudents([...result, ...historyStudents])
          setStudentsLoading(false)
        })
        .catch(err => {
          console.log(err)
        })
    }
  }, [data, selectedItem])

  // ! handle the selection from table checkbox
  const [selectedRows, setSelectedRows] = useState([])
  useEffect(() => {
    if (selectedRows) {
      // handle selected rows
      console.log('selected', selectedRows)
    }
  }, [selectedRows])

  // ! handle the input filter
  const [filteredData, setFilteredData] = useState(data) // we should use this in the table
  const [filterInputValue, setFilterInputValue] = useState('') // i added this so i can clear the input

  const handleCleanInput = () => {
    setFilterInputValue('') // clear the input
    // if there is a selected option filter first  based on the option
    if (selectedLevelOption?.length > 0) {
      const filteredBasedOnOption = data.filter(el => {
        return el.level.toLowerCase() == selectedLevelOption.toLowerCase()
      })

      // then set filtered data
      return setFilteredData(filteredBasedOnOption)
    }

    setFilteredData(data) // set the filtered to the default data
  }

  const handleInputSearchChange = e => {
    setFilterInputValue(e.target.value)

    if (selectedLevelOption?.length > 0) {
      // filter as an option
      const stageOneFilter = data.filter(el => {
        return el.level.toLowerCase().includes(selectedLevelOption.toLowerCase())
      })

      // filter then as the input
      const stageTwoFilter = stageOneFilter.filter(el => {
        return el.level.toLowerCase().includes(e.target.value.toLowerCase())
      })
      setFilteredData(stageTwoFilter)
    } else {
      setFilteredData(
        data.filter(el => {
          return el.name.toLowerCase().includes(e.target.value.toLowerCase())
        })
      )
    }
  }

  // !handle selected filter
  const [selectedLevelOption, setSelectedLevelOption] = useState() // just for the select

  const handleChangeLevel = e => {
    setSelectedLevelOption(e.target.value)
    setFilteredData(
      data.filter(el => {
        return el.level.toLowerCase().includes(e.target.value.toLowerCase())
      })
    )
  }

  // ! handle the dialog
  const [showDialog, setShowDialog] = useState(false)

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

  // ? dialog form
  const { handleSubmit, control, setValue } = useForm()

  // ? dialog select level
  const [selectedDialogLevel, setSelectedDialogLevel] = useState('')

  //? watch the buttons actions
  const [dialogSubmitAction, setDialogSubmitAction] = useState()

  //** handle the create */
  const handleCreateButtonAction = () => {
    //set the action to create
    setDialogSubmitAction('create')

    // clear the form
    setValue('name', '')
    setSelectedDialogLevel('')

    // open the dialog
    setShowDialog(true)
  }

  // ** handle the edit
  const handleEditAction = selected_id => {
    // set the action to edit
    setDialogSubmitAction('edit')

    // get the selected item
    const selectedItem = data.find(el => {
      return el.id == selected_id
    })

    // set the form values from selected item
    setValue('name', selectedItem.name)
    setSelectedDialogLevel(selectedItem.level_id)

    // open the dialog
    setShowDialog(true)
  }

  // ? submit the form
  const onSubmit = data_ => {
    if (dialogSubmitAction == 'create') {
      const addClasseConfig = {
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/classes`,
        method: 'POST',
        headers: {
          Authorization: `Bearer ${Cookies.get('AccessToken')}`
        },
        data: data_
      }
      axios(addClasseConfig)
        .then(res => {
          setData([
            ...data,
            {
              id: res.data.classe.id,
              name: res.data.classe.name,
              level: res.data.classe.level.name,
              level_id: res.data.classe.level.id
            }
          ])
          setFilteredData([
            ...data,
            {
              id: res.data.classe.id,
              name: res.data.classe.name,
              level: res.data.classe.level.name,
              level_id: res.data.classe.level.id
            }
          ])
          setMessage([
            {
              snackType: 'success',
              snackMessage: 'classe created successfully'
            }
          ])
        })
        .catch(err => {
          setMessage([
            {
              snackType: 'error',
              snackMessage: err.response.data.message
            }
          ])
          console.log('err', err)
        })
    } else {
      const editClasseConfig = {
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/classes/${selectedItem.id}`,
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${Cookies.get('AccessToken')}`
        },
        data: data_
      }
      axios(editClasseConfig)
        .then(res => {
          // find the specific element
          const element = filteredData.find(el => {
            return el.id == selectedItem.id
          })

          const elementFromData = data.find(el => {
            el.id == selectedItem.id
          })

          element.id = res.data.classe.id
          element.name = res.data.classe.name
          element.level = res.data.classe.level.name
          element.level_id = res.data.classe.level.id

          elementFromData.id = res.data.classe.id
          elementFromData.name = res.data.classe.name
          elementFromData.level = res.data.classe.level.name
          elementFromData.level_id = res.data.classe.level.id

          // update it
          setFilteredData(filteredData)
          setData(data)

          // message
          setMessage([
            {
              snackType: 'success',
              snackMessage: 'class updated successfully'
            }
          ])
        })
        .catch(err => {
          setMessage([
            {
              snackType: 'error',
              snackMessage: err.response.data.message
            }
          ])
          console.log(err)
        })
    }
  }

  // ! handle delete
  // ? confirmation
  const [deleteConfirmationDialog, setDeleteConfirmationDialog] = useState({
    open: false,
    type: '',
    item: null
  })

  const confirmDialog = (
    <Dialog
      open={deleteConfirmationDialog.open}
      aria-labelledby='alert-dialog-title'
      aria-describedby='alert-dialog-description'
    >
      <DialogTitle id='alert-dialog-title'>Delete {selectedRows.length > 0 ? 'classes' : 'class'}</DialogTitle>
      <DialogContent>
        <DialogContentText id='alert-dialog-description'>
          Are you sure you want to delete the {selectedRows.length > 0 ? 'classes' : 'class'}{' '}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button
          variant='contained'
          color='primary'
          onClick={() => {
            setDeleteConfirmationDialog({
              open: false,
              type: '',
              item: null
            })
          }}
        >
          cancel
        </Button>
        <Button
          variant='contained'
          color='error'
          onClick={() => {
            deleteConfirmationDialog.type == 'deleteMany'
              ? handleDeleteMany(deleteConfirmationDialog.item)
              : handleDeleteOneAction(deleteConfirmationDialog.item)

            setDeleteConfirmationDialog({
              open: false,
              type: '',
              item: null
            })
          }}
          autoFocus
        >
          delete
        </Button>
      </DialogActions>
    </Dialog>
  )

  //? handle delete one
  const handleDeleteOneAction = classe_id => {
    const deleteOneConfig = {
      method: 'DELETE',
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/classes/${classe_id}`,
      headers: {
        Authorization: `Bearer ${Cookies.get('AccessToken')}`
      }
    }
    axios(deleteOneConfig)
      .then(res => {
        const newDataFromData = data.filter(el => {
          return el.id != classe_id
        })

        const newDataFromFilter = filteredData.filter(el => {
          return el.id != classe_id
        })
        setData(newDataFromData)
        setFilteredData(newDataFromFilter)
        setMessage([
          {
            snackType: 'success',
            snackMessage: 'deleted successfully'
          }
        ])
      })
      .catch(err => {
        console.log(err)
        setMessage([
          {
            snackType: 'error',
            snackMessage: err.response.data.message
          }
        ])
      })
  }

  // ? handle delete many
  const handleDeleteMany = classe_ids => {
    const messages_ = []
    classe_ids.map(el => {
      let classe = data.find(element => {
        return element.id == el
      })
      let classe_name = classe.name

      let el_id = el

      let deleteManyConfig = {
        method: 'DELETE',
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/classes/${el_id}`,
        headers: {
          Authorization: `Bearer ${Cookies.get('AccessToken')}`
        }
      }
      axios(deleteManyConfig)
        .then(res => {
          console.log('message', res.data.message)

          const newDataFromData = data.filter(el => {
            return el.id != el_id
          })

          const newDataFromFilter = filteredData.filter(el => {
            return el.id != el_id
          })
          setData(newDataFromData)
          setFilteredData(newDataFromFilter)
          toast(`${classe_name} : delete successfully`, {
            duration: 4000,
            position: 'top-center',

            // Styling
            style: {
              backgroundColor: '#23AF62',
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
        .catch(err => {
          toast(`${classe_name} : ${err.response.data.message}`, {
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
        .finally(() => {})
    })
  }

  // ! the upgrade dialog
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false)
  const [studentsToBeUpgraded, setStudentsToBeUpgraded] = useState([])
  const [upgradeType, setUpgradeType] = useState('')
  const [upgradeTo, setUpgradeTo] = useState('')

  // ? watch the upgrade button action
  const handleUpgradeAction = () => {
    setShowUpgradeDialog(true)
  }

  // ? search filter
  const [filterUpgradeSearchValue, setFilterUpgradeSearchValue] = useState('')
  const [filteredStudents, setFilteredStudents] = useState(studentsRowsData)

  const HandleSearchUpgradeFilter = e => {
    setFilterUpgradeSearchValue(e.target.value)
    setFilteredStudents(
      studentsRowsData.filter(el => {
        return el.name.toLowerCase().includes(e.target.value.toLowerCase())
      })
    )
  }

  // ? clear search
  const handleClearSearch = () => {
    setFilterUpgradeSearchValue('')
    setFilteredStudents(studentsRowsData)
  }

  // ? handle the upgrade
  const handleUpgrade = data => {
    const form = new FormData()
    studentsToBeUpgraded.map(student => {
      /* student infos */
      console.log('studentsrowsdata', studentsRowsData)

      const student_ = studentsRowsData.find(item => {
        return item.id == student
      })
      const studentId = student
      const studentName = student_.name
      const studentCode = student_.code

      /* end student infos */
      const messages_ = []
      if (data.upgradeType === 'toNull') {
        form.append('upgradeType', 'toNull')
        form.append('new_classe_id', 1)
      } else if (data.upgradeType === 'nextYear') {
        form.append('new_classe_id', data.upgradeTo)
        form.append('upgradeType', 'nextYear')
      }
      form.append('app_current_year', Cookies.get('SelectedYear'))
      var data_ = {}
      if (data.upgradeType === 'toNull') {
        data_ = {
          upgradeType: data.upgradeType,
          app_current_year: Cookies.get('SelectedYear')
        }
      } else {
        data_ = {
          new_classe_id: data.upgradeTo,
          upgradeType: data.upgradeType,
          app_current_year: Cookies.get('SelectedYear')
        }
      }

      const axiosConfig = {
        method: 'PATCH',
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/students/${studentId}`,
        headers: {
          Authorization: `Bearer ${Cookies.get('AccessToken')}`
        },
        data: data_
      }
      axios(axiosConfig)
        .then(res => {
          setShowUpgradeDialog(false)

          /* get students info */
          toast(`student ${studentName} with code ${studentCode} has been updated successfully`, {
            duration: 4000,
            position: 'top-center',

            // Styling
            style: {
              backgroundColor: '#23AF62',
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
        .catch(err => {
          setShowUpgradeDialog(false)

          toast(`err during deleting ${studentName} with code ${studentCode} : ${err.response.data.message}`, {
            duration: 4000,
            position: 'top-center',

            // Styling
            style: {
              backgroundColor: '#CE4A4B',
              color: '#fff',
              width: '50vw'
            },
            className: '',

            // Aria
            ariaProps: {
              role: 'status',
              'aria-live': 'polite'
            }
          })
        })
        .finally(() => {
          setMessages(messages_)
        })
    })
  }

  // ! the table columns
  const columns = [
    { field: 'name', headerName: 'Name', minWidth: 220 },
    { field: 'level', headerName: 'Level', flex: 0.1 },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 0.1,
      renderCell: params => (
        <OptionsMenu
          setSelectedItem={setSelectedItem}
          id={params.id}
          iconButtonProps={{ size: 'small', sx: { color: 'text.secondary' } }}
          options={['students', 'upgrade', , 'update', 'delete']}
        />
      )
    }
  ]

  // !render the component

  return (
    <>
      <Card>
        <CardHeader title='Classes' />
        <Grid container spacing={2} paddingLeft={4} paddingRight={4}>
          <Grid container spacing={2} sm={8}>
            {/* start select levels */}
            <Grid item xs={12} sm={6}>
              <Select
                fullWidth
                displayEmpty
                size='small'
                value={selectedLevelOption}
                onChange={handleChangeLevel}
                renderValue={value =>
                  value?.length ? (Array.isArray(value) ? value.join(', ') : value) : 'Filter by levels'
                }
              >
                <MenuItem value='' selected>
                  <em>Filter by levels</em>
                </MenuItem>
                {levels.map((el, i) => {
                  return (
                    <MenuItem key={i} value={el.level_name}>
                      {el.level_name}
                    </MenuItem>
                  )
                })}
              </Select>
            </Grid>
            {/* end select levels */}
            {/* start search input */}
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                sm={4}
                value={filterInputValue}
                id='credit-card'
                size='small'
                placeholder='Search classes'
                onChange={e => handleInputSearchChange(e)}
                InputProps={{
                  startAdornment: (
                    <Box sx={{ mr: 2, display: 'flex' }}>
                      <Icon fontSize='1.25rem' icon='tabler:search' />
                    </Box>
                  ),
                  endAdornment: (
                    <IconButton
                      sx={{
                        mr: 2,
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.04)'
                        }
                      }}
                      onClick={handleCleanInput}
                    >
                      <Icon fontSize='1.25rem' icon='tabler:x' />
                    </IconButton>
                  )
                }}
              />
            </Grid>
            {/* end search input */}
          </Grid>
          {/* start buttons stack */}
          <Grid container sm={4} justifyContent={isSmallScreen ? 'flex-start' : 'flex-end'} mt={isSmallScreen ? 2 : 0}>
            <Stack direction='row' spacing={2}>
              <Button
                endIcon={<Icon fontSize='1.125rem' icon='mi:add' />}
                variant='contained'
                color='primary'
                onClick={() => {
                  handleCreateButtonAction()
                }}
              >
                Create
              </Button>
              <Button
                variant='contained'
                color='error'
                endIcon={<Icon fontSize='1.125rem' icon='mi:delete' />}
                disabled={selectedRows.length > 0 ? false : true}
                onClick={() => {
                  setDeleteConfirmationDialog({
                    open: true,
                    type: 'deleteMany',
                    item: selectedRows
                  })

                  /* handleDeleteMany(selectedRows) */
                }}
              >
                Delete
              </Button>
            </Stack>
          </Grid>
          {/* end buttons stack */}
        </Grid>
        {/* start data grid */}
        <Box mt={2}>
          <DataGrid
            loading={loading}
            autoHeight
            rowHeight={60}
            rows={filteredData}
            columns={columns}
            pageSize={5}
            rowsPerPageOptions={[5, 10, 20]}
            pagination
            checkboxSelection
            onRowSelectionModelChange={newSelection => {
              setSelectedRows(newSelection)
            }}
            disableRowSelectionOnClick
          />
        </Box>
      </Card>
      {/* end data grid */}
      {/* start edit create dialog */}
      <Dialog open={showDialog} scroll='body' maxWidth='md' sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}>
        <DialogTitle>{dialogSubmitAction == 'create' ? 'Create new class' : 'Edit a class'}</DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={2}>
              <Grid item sm={12}>
                <Controller
                  name='name'
                  control={control}
                  rules={{
                    required: 'class name is required'
                  }}
                  render={({ field: { onChange, value }, fieldState: { error } }) => (
                    <TextField
                      value={value}
                      fullWidth
                      label='class name'
                      onChange={onChange}
                      error={!!error}
                      helperText={error ? error.message : null}
                    />
                  )}
                />
              </Grid>
              <Grid item sm={12}>
                <Controller
                  defaultValue={selectedDialogLevel}
                  control={control}
                  name='level_id'
                  rules={{
                    required: 'please select the level'
                  }}
                  render={({ field: { onChange, value }, fieldState: { error } }) => (
                    <Select
                      fullWidth
                      displayEmpty
                      value={selectedDialogLevel}
                      onChange={e => {
                        onChange(e.target.value)
                        setSelectedDialogLevel(e.target.value)
                      }}
                      error={!!error}
                      helperText={error ? error.message : null}
                    >
                      <MenuItem value=''>Select a level</MenuItem>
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
              <Grid item sm={12}>
                <Button type='submit' variant='contained' color='primary'>
                  Submit
                </Button>
              </Grid>
            </Grid>
          </form>
        </DialogContent>
        <CustomCloseButton
          onClick={() => {
            setShowDialog(false)
          }}
        >
          <Icon icon='tabler:x' fontSize='1.25rem' />
        </CustomCloseButton>
      </Dialog>
      {/* end edit create dialog */}
      {/* start upgrade dialog */}
      <Dialog
        fullWidth
        open={showUpgradeDialog}
        scroll='body'
        maxWidth='md'
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <form onSubmit={handleSubmit(handleUpgrade)}>
          <DialogTitle>Upgrade a class</DialogTitle>
          <DialogContent>
            {/* start upgrade type select */}
            <Grid container sm={12} style={{ padding: isSmallScreen ? 0 : '10px' }} mb={isSmallScreen ? 2 : 0}>
              <Controller
                control={control}
                name='upgradeType'
                defaultValue={upgradeType}
                rules={{
                  required: 'select an upgrade type'
                }}
                render={({ field: { onChange, value }, fieldState: { error } }) => (
                  <Select
                    size='small'
                    fullWidth
                    displayEmpty
                    value={upgradeType}
                    onChange={e => {
                      onChange(e.target.value)
                      if (e.target.value == 'toNull') {
                        setUpgradeTo('')
                      }
                      setUpgradeType(e.target.value)
                    }}
                    error={!!error}
                    helperText={error ? error.message : null}
                  >
                    <MenuItem value=''>Select an upgrade type</MenuItem>
                    <MenuItem value='nextYear'>Next year</MenuItem>
                    <MenuItem value='toNull'>Quit School</MenuItem>
                  </Select>
                )}
              />
            </Grid>
            {/* end upgrade type select */}
            {/* start upgrade classe select */}
            <Grid container sm={12} style={{ padding: isSmallScreen ? 0 : '10px' }} mb={isSmallScreen ? 2 : 0}>
              <Controller
                name='upgradeTo'
                defaultValue={upgradeTo}
                control={control}
                rules={{
                  required: upgradeType != 'toNull' ? 'please select class to upgrade to' : false
                }}
                render={({ field: { onChange, value }, fieldState: { error } }) => (
                  <Select
                    size='small'
                    fullWidth
                    displayEmpty
                    disabled={upgradeType == 'toNull' ? true : false}
                    value={upgradeTo}
                    onChange={e => {
                      onChange(e.target.value)
                      setUpgradeTo(e.target.value)
                    }}
                    error={!!error}
                    helperText={error ? error.message : null}
                  >
                    <MenuItem value=''>Select class to upgrade to</MenuItem>
                    {data.map((el, i) => {
                      return (
                        <MenuItem key={i} value={el.id}>
                          {el.name}
                        </MenuItem>
                      )
                    })}
                  </Select>
                )}
              />
            </Grid>
            {/* end upgrade class select */}
            {/* start upgrade search */}
            <Grid container sm={12} style={{ padding: isSmallScreen ? 0 : '10px' }}>
              <Grid item sm={8} xs={12}>
                <TextField
                  onChange={HandleSearchUpgradeFilter}
                  fullWidth
                  size='small'
                  ml={2}
                  value={filterUpgradeSearchValue}
                  placeholder='Search by names'
                  InputProps={{
                    startAdornment: (
                      <Box sx={{ mr: 2, display: 'flex' }}>
                        <Icon fontSize='1.25rem' icon='tabler:search' />
                      </Box>
                    ),
                    endAdornment: (
                      <IconButton
                        onClick={handleClearSearch}
                        sx={{
                          mr: 2,
                          '&:hover': {
                            backgroundColor: 'rgba(0, 0, 0, 0.04)'
                          }
                        }}
                      >
                        <Icon fontSize='1.25rem' icon='tabler:x' />
                      </IconButton>
                    )
                  }}
                />
              </Grid>
              <Grid
                container
                sm={4}
                xs={12}
                justifyContent={isSmallScreen ? 'flex-start' : 'flex-end'}
                mt={isSmallScreen ? 2 : 0}
              >
                <Grid item>
                  <Button
                    variant='contained'
                    type='submit'
                    color='primary'
                    disabled={studentsToBeUpgraded.length > 0 ? false : true}
                  >
                    upgrade
                  </Button>
                </Grid>
              </Grid>
            </Grid>
            {/* end upgrade search */}
            <DataGrid
              loading={studentsLoading}
              rows={filteredStudents}
              columns={studentsColumns}
              autoHeight
              checkboxSelection
              style={{
                marginTop: isSmallScreen ? '9px' : 0
              }}
              onRowSelectionModelChange={newSelection => {
                setStudentsToBeUpgraded(newSelection)
              }}
              disableRowSelectionOnClick
            />
          </DialogContent>
          <CustomCloseButton
            onClick={() => {
              setShowUpgradeDialog(false)
            }}
          >
            <Icon icon='tabler:x' fontSize='1.25rem' />
          </CustomCloseButton>
        </form>
      </Dialog>
      {/* start delete confirmation */}
      {confirmDialog}
      {/* end delete confirmation */}
      {/* start snacks */}
      {message.length > 0 ? (
        message.map((el, i) => {
          const currentOffset = i * 40 // 60 is the approximate height of a Snackbar, 20 is the margin

          return (
            <Snack
              key={el}
              open={snackOpen}
              setOpen={setSnackOpen}
              snackType={el.snackType}
              snackMessage={el.snackMessage}
              marginTop={`${currentOffset}px`}
            />
          )
        })
      ) : (
        <></>
      )}
    </>
  )
}

/* 

   
*/

export default Classes
