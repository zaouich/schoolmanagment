import { useState, useEffect, createRef } from 'react'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import { DataGrid } from '@mui/x-data-grid'
import MenuItem from '@mui/material/MenuItem'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'
import OptionsMenu from 'src/@core/components/option-menu'
import Button from '@mui/material/Button'
import StudentDialog from './StudentDialog'
import Cookies from 'js-cookie'
import axios from 'axios'
import { useRouter } from 'next/router'
import Snack from '../components/Snack'
import StudentUpgradeDialog from './StudentUpgradeDialog'
import {
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel
} from '@mui/material'
import toast from 'react-hot-toast'
import StudentMarksDialog from './StudentMarksDialog'

const Students = () => {
  const [loading, setLoading] = useState(true)
  const dialogRef = createRef()
  const UpgradeRef = createRef()

  const [router, setRouter] = useState(useRouter())

  const [filteredData, setFilteredData] = useState([])
  const [filters, setFilters] = useState({})
  const [value, setValue] = useState('')
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 7 })
  const [selectedRows, setSelectedRows] = useState([])

  const [selectedItem, setSelectedItem] = useState()

  //!marks
  const [openMarksDialog, setOpenMarksDialog] = useState({
    open: false,
    studentId: null
  })

  //! errors
  const [open, setOpen] = useState(false)

  const [snackMessage, setSnackMessage] = useState(null)
  const [snackType, setSnackType] = useState(null)

  // ! confirmations
  const [openConfirmDelete, setOpenConfirmDelete] = useState()

  const [deletePermanently, setDeletePermanently] = useState(false)

  const confirmDialog = (
    <Dialog
      open={openConfirmDelete?.open}
      aria-labelledby='alert-dialog-title'
      aria-describedby='alert-dialog-description'
    >
      <DialogTitle id='alert-dialog-title'>Delete {selectedRows.length > 0 ? 'students' : 'student'}</DialogTitle>
      <DialogContent>
        {/*   <DialogContentText id='alert-dialog-description'>
          Are you sure you want to delete the {selectedRows.length > 0 ? 'students' : 'student'}{' '}
        </DialogContentText> */}
        <FormControlLabel
          onChange={e => {
            e.target.checked ? setDeletePermanently(false) : setDeletePermanently(true)
          }}
          control={<Checkbox defaultChecked />}
          label={`Save ${selectedRows.length > 0 ? 'students' : 'student'} in the history (recommended)`}
        />
      </DialogContent>
      <DialogActions>
        <Button
          variant='contained'
          color='primary'
          onClick={() => {
            setOpenConfirmDelete({
              open: false,
              type: '',
              ids: null
            })
          }}
        >
          cancel
        </Button>
        <Button
          variant='contained'
          color='error'
          onClick={() => {
            handleDelete(openConfirmDelete.ids)

            setOpenConfirmDelete({
              open: false,
              type: '',
              ids: null
            })
          }}
          autoFocus
        >
          delete
        </Button>
      </DialogActions>
    </Dialog>
  )

  const handleDelete = ids => {
    console.log('filteredData', filteredData)
    ids.map(el => {
      console.log('el', el)

      const student_ = filteredData.find(f => {
        return f.id == el
      })
      const studentName = student_.name
      const studentCode = student_.code
      const id = el

      const axiosConfig = {
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/students/${id}`,
        method: 'DELETE',
        data: {
          current_year: Cookies.get('SelectedYear'),
          delete_permanently: deletePermanently
        },
        headers: {
          Authorization: `Bearer ${Cookies.get('AccessToken')}`
        }
      }
      axios(axiosConfig)
        .then(res => {
          toast(`${studentName} with code  ${studentCode} : delete successfully`, {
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
          setFilteredData(
            filteredData.filter(f => {
              return f.id != el
            })
          )
        })
        .catch(err => {
          toast(`${studentName} with code  ${studentCode} : ${err.response.data.message}`, {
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
  }

  // ! classes & levels
  const [appClasses, setAppClasses] = useState([])

  const [appLevels, setAppLevels] = useState([])

  /* table */
  const [fetchedData, setFetchedData] = useState([]) // fetched data from the server

  const [studentsConfig, setStudentsConfig] = useState({
    title: 'Students',
    columns: [
      { field: 'name', headerName: 'Name', minWidth: 220 },
      { field: 'code', headerName: 'Code', flex: 0.1 },
      { field: 'level', headerName: 'Level', flex: 0.1, options: [] },
      {
        field: 'classe',
        headerName: 'Class',
        flex: 0.1,
        options: []
      },
      {
        field: 'actions',
        headerName: 'Actions',
        flex: 0.1,
        renderCell: params => (
          <OptionsMenu
            setSelectedItem={setSelectedItem}
            id={params.id}
            iconButtonProps={{ size: 'small', sx: { color: 'text.secondary' } }}
            options={['upgrade', 'details', 'card', 'edit', 'delete', 'marks']}
          />
        )
      }
    ]
  }) // table configuration
  useEffect(() => {
    const classesConfig = {
      method: 'GET',
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/classes`,
      headers: {
        Authorization: `Bearer ${Cookies.get('AccessToken')}`
      }
    }

    const levelsConfig = {
      method: 'GET',
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/levels`,
      headers: {
        Authorization: `Bearer ${Cookies.get('AccessToken')}`
      }
    }

    Promise.all([axios(classesConfig), axios(levelsConfig)])
      .then(([classesRes, levelsRes]) => {
        const classesData = classesRes.data.map(el => ({ id: el.id, name: el.name }))
        const levelsData = levelsRes.data.map(el => ({ id: el.id, name: el.name }))

        setAppClasses(classesData)
        setAppLevels(levelsData)

        setStudentsConfig(prevConfig => ({
          ...prevConfig,
          columns: prevConfig.columns.map(el => {
            if (el.field === 'classe') {
              return { ...el, options: classesData.map(el => el.name) }
            }
            if (el.field === 'level') {
              return { ...el, options: levelsData.map(el => el.name) }
            }

            return el
          })
        }))
      })
      .catch(err => {
        console.log(err)
      })
  }, [])

  // !levels
  //
  useEffect(() => {
    if (selectedItem && selectedItem.action == 'edit') {
      const selectedId = selectedItem.id
      dialogRef.current.editStudent(selectedId)
    }
    if (selectedItem && selectedItem.action == 'upgrade') {
      const selectedId = selectedItem.id
      UpgradeRef.current.showUpgradeDialog(selectedId)
    }
    if (selectedItem && selectedItem.action == 'delete') {
      setOpenConfirmDelete({
        open: true,
        type: 'one',
        ids: [selectedItem.id]
      })
    }
    if (selectedItem && selectedItem.action == 'marks') {
      setOpenMarksDialog({
        open: true,
        studentId: selectedItem.id
      })
    }
  }, [selectedItem])

  /* dialog */

  // Fetch data based on the table configuration
  useEffect(() => {
    // ? fetch the data from the server
    // ? get the selected year id

    const axiosConfig = {
      method: 'GET',
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/students`,

      headers: {
        Authorization: 'Bearer ' + Cookies.get('AccessToken')
      },
      params: {
        year_id: Cookies.get('SelectedYear')
      }
    }
    axios(axiosConfig)
      .then(response => {
        const students = response.data.map(student => {
          return {
            id: student.id,
            name: student.user.firstName + ' ' + student.user.lastName,
            code: student.user.username,
            first_name: student.user.firstName,
            last_name: student.user.lastName,
            level_id: student.classe?.level.id,
            classe_id: student.classe?.id,
            classe: student.classe?.name || 'undefined',
            level: student.classe?.level.name || 'undefined',
            email: student.user.email,
            phone: student.user.phone,
            gender: student.user.gender,
            address: student.user.address,
            birth_date: student.user.birth_date
          }
        })
        setFilteredData(students)
        setFetchedData(students)

        console.log('students', students)
      })
      .catch(error => {
        console.log(error)
      })
      .then(() => {
        setLoading(false)
      })
  }, [useRouter()])

  // function that help for the filtering by search and select
  const applyFilters = (searchValue, filters) => {
    let filtered = fetchedData.filter(item =>
      Object.entries(filters).every(([field, value]) => {
        if (value !== '') {
          return item[field] === value
        }

        return true
      })
    )

    filtered = filtered.filter(item =>
      Object.values(item).some(
        field => typeof field === 'string' && field.toLowerCase().includes(searchValue.toLowerCase())
      )
    )

    setFilteredData(filtered)
  }

  // filter by search
  const handleFilter = val => {
    setValue(val)

    applyFilters(val, filters)
  }

  // filter by select the option of any column
  const handleSelectChange = (event, field) => {
    const newFilters = { ...filters, [field]: event.target.value }
    setFilters(newFilters)
    applyFilters(value, newFilters)
  }

  // clear search
  const clearSearch = () => {
    setValue('')
  }

  // Inside TableComponent function
  const handleSelectionModelChange = newSelection => {
    setSelectedRows(newSelection)
  }

  const renderSelectFilters = () => {
    return studentsConfig.columns.map(column => {
      if (column.options && column.options.length > 0) {
        return (
          <CustomTextField
            key={column.field}
            select
            fullWidth
            defaultValue=''
            SelectProps={{ displayEmpty: true }}
            inputProps={{ 'aria-label': column.headerName }}
            onChange={event => handleSelectChange(event, column.field)}
          >
            <MenuItem value=''>{`filter by ${column.field == 'classe' ? 'class' : column.field}...`}</MenuItem>
            {column.options.map(option => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </CustomTextField>
        )
      }

      return null
    })
  }

  return (
    <>
      <Card>
        <CardHeader title={studentsConfig.title} />
        <Box
          sx={{
            gap: 2,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center',
            justifyContent: 'space-between',
            p: theme => theme.spacing(2, 5, 4, 5)
          }}
        >
          {renderSelectFilters()} {/* select inputs */}
        </Box>
        <Box
          sx={{
            gap: 2,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center',
            justifyContent: 'space-between',
            p: theme => theme.spacing(2, 5, 4, 5)
          }}
        >
          <CustomTextField
            value={value}
            placeholder={`Search ${studentsConfig.title}...`}
            onChange={e => handleFilter(e.target.value)}
            InputProps={{
              startAdornment: (
                <Box sx={{ mr: 2, display: 'flex' }}>
                  <Icon fontSize='1.25rem' icon='tabler:search' />
                </Box>
              ),
              endAdornment: (
                <IconButton size='small' title='Clear' aria-label='Clear' onClick={clearSearch}>
                  <Icon fontSize='1.25rem' icon='tabler:x' />
                </IconButton>
              )
            }}
            sx={{
              flex: '1',
              '& .MuiInputBase-root > svg': {
                mr: 2
              }
            }}
          />
          <Button
            variant='contained'
            onClick={() => {
              dialogRef.current.addNewStudent()
            }}
            endIcon={<Icon fontSize='1.125rem' icon='mi:add' />}
          >
            Add
          </Button>
          <Button
            variant='contained'
            color='error'
            disabled={selectedRows.length === 0}
            endIcon={<Icon fontSize='1.125rem' icon='mi:delete' />}
            onClick={() => {
              setOpenConfirmDelete({
                open: true,
                type: 'many',
                ids: selectedRows
              })
            }}
          >
            Delete
          </Button>
        </Box>

        <DataGrid
          autoHeight
          pagination
          rows={filteredData}
          rowHeight={60}
          columns={studentsConfig.columns}
          checkboxSelection
          disableRowSelectionOnClick
          pageSizeOptions={[5, 7, 10, 100]}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          rowSelectionModel={selectedRows}
          onRowSelectionModelChange={handleSelectionModelChange}
          loading={loading}
        />
      </Card>
      <StudentMarksDialog openMarksDialog={openMarksDialog} setOpenMarksDialog={setOpenMarksDialog} />

      <StudentDialog
        ref={dialogRef}
        students={filteredData}
        setStudents={setFilteredData}
        classes={appClasses}
        levels={appLevels}
        setOpen={setOpen}
        setSnackMessage={setSnackMessage}
        setSnackType={setSnackType}
      />
      <StudentUpgradeDialog
        ref={UpgradeRef}
        students={filteredData}
        setStudents={setFilteredData}
        classes={appClasses}
        levels={appLevels}
        setOpen={setOpen}
        setSnackMessage={setSnackMessage}
        setSnackType={setSnackType}
      />
      <Snack
        open={open}
        setOpen={setOpen}
        snackMessage={snackMessage}
        setSnackMessage={setSnackMessage}
        setSnackType={setSnackType}
        snackType={snackType}
      />
      {confirmDialog}
    </>
  )
}

export default Students
