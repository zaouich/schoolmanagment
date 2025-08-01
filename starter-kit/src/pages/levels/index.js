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

const Level = () => {
  const [loading, setLoading] = useState(true)

  // ! style
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'))

  //! forms
  const { handleSubmit, control, setValue } = useForm()

  // ! dialogs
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

  // ! categories
  const [categories, setCategories] = useState([])
  const [openCategoriesDialog, setOpenCategoriesDialog] = useState(false)

  const categoriesDialog = (
    <>
      <Dialog
        open={openCategoriesDialog}
        scroll='body'
        maxWidth='md'
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle>Create new category</DialogTitle>
        <DialogContent>
          <form
            onSubmit={handleSubmit(data => {
              const categoryConfig = {
                url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/categories`,
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${Cookies.get('AccessToken')}`
                },
                data: { name: data.name }
              }
              axios(categoryConfig)
                .then(res => {
                  /*  setCategories(categories.push(res.data.category.name)) */
                  console.log(res.data.category.name)
                  setCategories([...categories, res.data.category.name])
                  setOpenCategoriesDialog(false)
                  toast(`created successfully`, {
                    duration: 4000,
                    position: 'top-center',
                    style: {
                      backgroundColor: '#23AF62',
                      color: '#fff'
                    },
                    className: '',
                    ariaProps: {
                      role: 'status',
                      'aria-live': 'polite'
                    }
                  })
                })
                .catch(err => {
                  console.log(err)
                  toast(`${err.response.data.message}`, {
                    duration: 4000,
                    position: 'top-center',
                    style: {
                      backgroundColor: '#CE4A4B',
                      color: '#fff'
                    },
                    className: '',
                    ariaProps: {
                      role: 'status',
                      'aria-live': 'polite'
                    }
                  })
                })
            })}
          >
            <Controller
              name='name'
              control={control}
              rules={{
                required: 'please enter the category name'
              }}
              render={({ field: { onChange, value }, fieldState: { error } }) => (
                <TextField
                  value={value}
                  fullWidth
                  label='category name'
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
              setOpenCategoriesDialog(false)
            }}
          >
            <Icon icon='tabler:x' fontSize='1.25rem' />
          </CustomCloseButton>
        </DialogContent>
      </Dialog>
    </>
  )

  // ! level dialog
  const [selectedCategoryToPost, setSelectedCategoryToPost] = useState('')
  const [selectedLevelToUpdate, setSelectedLevelToUpdate] = useState('')
  const [levelCategory, setLevelCategory] = useState('')

  const [levelDialog, setLevelDialog] = useState({
    open: false,
    type: null,
    id: null
  })
  useEffect(() => {
    let type = levelDialog.type
    if (type && type == 'create') {
      setValue('name', '')
      setValue('category', '')

      setLevelCategory('')
    } else if (type && type == 'update') {
      setValue('name', selectedLevelToUpdate.name)
      setLevelCategory(selectedLevelToUpdate.category)
      setValue('category', selectedLevelToUpdate.category)
    }
  }, [levelDialog])

  const levelDialogComponent = (
    <>
      <Dialog
        open={levelDialog.open}
        scroll='body'
        maxWidth='md'
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle>{levelDialog.type} a level</DialogTitle>
        <DialogContent>
          <form
            onSubmit={handleSubmit(data => {
              if (levelDialog.type == 'update') {
                const axiosConfig = {
                  method: 'PUT',
                  url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/levels/${levelDialog.id}`,
                  headers: {
                    Authorization: `Bearer ${Cookies.get('AccessToken')}`
                  },
                  data
                }
                axios(axiosConfig)
                  .then(res => {
                    console.log('response.data is', res.data)

                    let level = levels.find(el => {
                      return el.id == res.data.level.id
                    })
                    level.name = data.name
                    level.category = data.category
                    setLevels(levels)
                    setFilteredLevels(levels)

                    setLevelDialog(false)
                    toast(`level ${data.name}  has been updated successfully`, {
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
                    setLevelDialog(false)
                    toast(`${err.response.data.message}`, {
                      duration: 4000,
                      position: 'top-center',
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
              } else if (levelDialog.type == 'create') {
                const axiosConfig = {
                  method: 'POST',
                  url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/levels`,
                  headers: {
                    Authorization: `Bearer ${Cookies.get('AccessToken')}`
                  },
                  data
                }
                axios(axiosConfig)
                  .then(res => {
                    setLevels([...levels, res.data])
                    setFilteredLevels([...filteredLevels, res.data])
                    setLevelDialog(false)
                    toast(`level ${res.data.name}  has been created successfully`, {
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
                    setLevelDialog(false)
                    toast(`${err.response.data.message}`, {
                      duration: 4000,
                      position: 'top-center',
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
              }
            })}
          >
            <Grid container rowSpacing={2}>
              <Grid item sm={12} xs={12}>
                <Controller
                  control={control}
                  name='name'
                  rules={{
                    required: 'please enter a level name'
                  }}
                  render={({ field: { onChange, value }, fieldState: { error } }) => (
                    <TextField
                      value={value}
                      fullWidth
                      label='level name'
                      onChange={onChange}
                      error={!!error}
                      helperText={error ? error.message : null}
                    />
                  )}
                />
              </Grid>
              <Grid item sm={12} xs={12}>
                <Controller
                  defaultValue={levelCategory}
                  control={control}
                  name='category'
                  rules={{
                    required: 'please select a category'
                  }}
                  render={({ field: { onChange, value }, fieldState: { error } }) => (
                    <Select
                      fullWidth
                      value={value}
                      error={!!error}
                      helperText={error ? error.message : null}
                      onChange={e => {
                        onChange(e.target.value)
                        setLevelCategory(e.target.value)
                      }}
                      displayEmpty
                    >
                      <MenuItem value=''>select a category</MenuItem>
                      {categories.map(el => {
                        return (
                          <MenuItem key={el} value={el}>
                            {el}
                          </MenuItem>
                        )
                      })}
                    </Select>
                  )}
                />
              </Grid>
              <Grid item sm={12} xs={12}>
                <Button variant='contained' color='primary' type='submit'>
                  {levelDialog.type}
                </Button>
              </Grid>
            </Grid>
          </form>
        </DialogContent>
        <CustomCloseButton
          onClick={() => {
            setLevelDialog({
              open: false,
              type: null,
              id: null
            })
          }}
        >
          <Icon icon='tabler:x' fontSize='1.25rem' />
        </CustomCloseButton>
      </Dialog>
    </>
  )

  // ! data grid content
  const [selectedItem, setSelectedItem] = useState()
  useEffect(() => {
    if (selectedItem && selectedItem.action == 'edit') {
      // get the data of the selected item

      const level_ = levels.find(el => {
        return el.id == selectedItem.id
      })
      setSelectedLevelToUpdate(level_)

      // set value to fill the form
      setLevelDialog({
        open: true,
        type: 'update',
        id: selectedItem.id
      })
    } else if (selectedItem && selectedItem.action == 'delete') {
      setSelectedRows([selectedItem.id])
      setOpenDeleteLevelDialog(true)
    }
  }, [selectedItem])

  // ! selected rows
  const [selectedRows, setSelectedRows] = useState([])

  // ! handle delete
  const [openDeleteLevelDialog, setOpenDeleteLevelDialog] = useState(false)

  // ? delete function
  const handleDelete = () => {
    selectedRows.map(el => {
      const level_id = el

      const level_name = levels.find(f => {
        return f.id == level_id
      }).name

      const axiosConfig = {
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/levels/${el}`,
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${Cookies.get('AccessToken')}`
        }
      }
      axios(axiosConfig)
        .then(res => {
          const newDataLevels = levels.filter(f => {
            return f.id != el
          })

          const newDataFiltered = levels.filter(f => {
            return f.id != el
          })

          setLevels(newDataLevels)
          setFilteredLevels(newDataFiltered)
          toast(`level ${level_name}  has been deleted successfully`, {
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
          setLevelDialog(false)
          toast(`level ${level_name} ${err.response.data.message}`, {
            duration: 4000,
            position: 'top-center',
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
    })
  }

  // ? delete dialog
  const deleteLevelDialog = (
    <>
      <Dialog
        open={openDeleteLevelDialog}
        aria-labelledby='alert-dialog-title'
        aria-describedby='alert-dialog-description'
      >
        <DialogTitle id='alert-dialog-title'>Delete {selectedRows.length > 1 ? 'levels' : 'level'}</DialogTitle>
        <DialogContent>
          <DialogContentText id='alert-dialog-description'>
            Are you sure you want to delete the {selectedRows.length > 1 ? 'levels' : 'level'}{' '}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            variant='contained'
            color='primary'
            onClick={() => {
              setOpenDeleteLevelDialog(false)
            }}
          >
            cancel
          </Button>
          <Button
            variant='contained'
            color='error'
            autoFocus
            onClick={() => {
              setOpenDeleteLevelDialog(false)
              handleDelete()
            }}
          >
            delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )

  const columns = [
    {
      field: 'name',
      headerName: 'Name',
      minWidth: 220
    },
    {
      field: 'category',
      headerName: 'Category',
      flex: 0.1
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 0.1,
      renderCell: params => {
        return (
          <OptionsMenu
            id={params.id}
            setSelectedItem={setSelectedItem}
            options={['classes', 'subjects', 'edit', 'delete']}
          />
        )
      }
    }
  ]
  const [levels, setLevels] = useState([])

  const [filteredLevels, setFilteredLevels] = useState(levels)
  const [levelsClasses, setLevelClasses] = useState([])
  const [levelsSubjects, setLevelSubjects] = useState([])

  useEffect(() => {
    const levelsConfig = {
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/levels`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${Cookies.get('AccessToken')}`
      }
    }

    const categoriesConfig = {
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/categories`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${Cookies.get('AccessToken')}`
      }
    }
    axios(levelsConfig)
      .then(res => {
        setLevels(res.data)
        setFilteredLevels(res.data)
      })
      .catch(err => {
        console.log(err)
      })
      .then(() => {
        setLoading(false)
      })
    axios(categoriesConfig)
      .then(res => {
        setCategories(res.data)
      })
      .catch(err => {
        console.log('xxxxxxxxxxxx', err)
        alert('error during fetching categories')
      })
  }, [])

  // ! start filter
  const [searchBarValue, setSearchBarValue] = useState('')
  const [searchSelectCategory, setSearchSelectCategory] = useState('')

  return (
    <>
      <Card>
        <CardHeader title='levels' />
        <Grid container sm={12}>
          {/* input and select */}

          <Grid container sm={6} xs={12} columnSpacing={2}>
            <Grid item xs={12} sm={6} mb={isSmallScreen ? 2 : 0}>
              <TextField
                value={searchBarValue}
                onChange={e => {
                  setSearchBarValue(e.target.value)
                  if (searchSelectCategory.length > 0) {
                    const filteredByCategory = levels.filter(el => {
                      return el.category.toLowerCase().includes(searchSelectCategory)
                    })

                    const filteredBySearch = filteredByCategory.filter(el => {
                      return el.name.toLowerCase().includes(e.target.value.toLowerCase())
                    })
                    setFilteredLevels(filteredBySearch)
                  } else {
                    setFilteredLevels(
                      levels.filter(el => {
                        return el.name.toLowerCase().includes(e.target.value.toLowerCase())
                      })
                    )
                  }
                }}
                fullWidth
                placeholder='search by name'
                size='small'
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
                    >
                      <Icon fontSize='1.25rem' icon='tabler:x' />
                    </IconButton>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} mb={isSmallScreen ? 2 : 0}>
              <Select
                fullWidth
                value={searchSelectCategory}
                onChange={e => {
                  setSearchSelectCategory(e.target.value)
                  setFilteredLevels(
                    levels.filter(el => {
                      return el.category.toLowerCase().includes(e.target.value.toLowerCase())
                    })
                  )
                }}
                name='level'
                size='small'
                displayEmpty
              >
                <MenuItem value=''>search by category</MenuItem>
                {categories.map(el => {
                  return (
                    <MenuItem key={el} value={el}>
                      {el}
                    </MenuItem>
                  )
                })}
                {/* <MenuItem value='primary'>primary</MenuItem>
                <MenuItem value='lycee'>lycee</MenuItem> */}
              </Select>
            </Grid>
          </Grid>

          <Grid container xs={12} sm={6} justifyContent={isSmallScreen ? 'flex-start' : 'flex-end'}>
            {/* three buttons */}
            <Stack spacing={2} direction={'row'}>
              <Button
                variant='contained'
                color='primary'
                onClick={() => setOpenCategoriesDialog(true)}
                endIcon={<Icon fontSize='1.125rem' icon='mi:add' />}
              >
                Category
              </Button>
              <Button
                variant='contained'
                color='primary'
                endIcon={<Icon fontSize='1.125rem' icon='mi:add' />}
                onClick={() => {
                  setLevelDialog({
                    open: true,
                    type: 'create',
                    id: null
                  })
                }}
              >
                Add{' '}
              </Button>
              <Button
                disabled={selectedRows.length > 0 ? false : true}
                variant='contained'
                color='error'
                endIcon={<Icon fontSize='1.125rem' icon='mi:delete' />}
                onClick={() => {
                  setOpenDeleteLevelDialog(true)
                }}
              >
                Delete
              </Button>
            </Stack>
          </Grid>
        </Grid>
        <Grid container xs={12} sm={6}></Grid>
        {/* start data grid */}
        <DataGrid
          loading={loading}
          autoHeight
          rows={filteredLevels}
          columns={columns}
          checkboxSelection
          disableRowSelectionOnClick
          onRowSelectionModelChange={selected => {
            setSelectedRows(selected)
          }}
          style={{ marginTop: '9px' }}
        />
        {/* start dialogs */}
        {/* start category dialog */}
        {categoriesDialog}
        {levelDialogComponent}
        {deleteLevelDialog}
      </Card>
    </>
  )
}

export default Level
