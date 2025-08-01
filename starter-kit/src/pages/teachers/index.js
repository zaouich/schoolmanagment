import { useState, useEffect, createRef } from 'react'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import { DataGrid } from '@mui/x-data-grid'
import axios from 'axios'
import MenuItem from '@mui/material/MenuItem'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Icon from 'src/@core/components/icon'
import OptionsMenu from 'src/@core/components/option-menu'
import Button from '@mui/material/Button'
import DatePicker from 'react-datepicker'
import CustomTextField from 'src/@core/components/mui/text-field'
import DatePickerWrapper from 'src/@core/styles/libs/react-datepicker'
import CircularProgress from '@mui/material/CircularProgress'
import Cookies from 'js-cookie'
import { Divider } from '@mui/material'
import DialogAlert from './DialogAlert'
import Snack from './Snack'

import Translations from 'src/layouts/components/Translations'
import TeacherDialog from './TeacherDialog'
import { useRef } from 'react'

const Teachers = () => {
  const [selectedDate, setSelectedDate] = useState(null)
  const [filteredData, setFilteredData] = useState([])
  const [filters, setFilters] = useState({})
  const [value, setValue] = useState('')
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 7 })
  const [selectedRows, setSelectedRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [classes, setClasses] = useState([])
  const [fetchedData, setFetchedData] = useState([])
  const [selectedItem, setSelectedItem] = useState()
  const [data, setData] = useState([])
  const [openDialog, setOpenDialog] = useState(false)
  const [openDialogUpgrade, setOpenDialogUpgrade] = useState(false)
  const [open, setOpen] = useState(false)
  const [snackMessage, setSnackMessage] = useState(null)
  const [snackType, setSnackType] = useState(null)
  const [handleDelete, setHandleDelete] = useState(false)
  const teacherDialogRef = useRef()
  const UpgradeRef = createRef()

  // get classes :
  useEffect(() => {
    const fetchData = async () => {
      try {
        const accessToken = Cookies.get('AccessToken')

        const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/classes`, {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        })
        const classesName = []
        response.data.map(e => classesName.push(e.name))
        setClasses(classesName)
      } catch (error) {
        console.error('Error fetching data:', error)
      }
    }

    fetchData()
  }, [])

  const fetchTeachersData = async () => {
    try {
      setLoading(true)
      const accessToken = Cookies.get('AccessToken')
      const currentYear = Cookies.get('SelectedYear')
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/teachers?year_id=${currentYear}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      })

      const teachers = response.data.map(teacher => ({
        id: teacher.id,
        name: `${teacher.user.firstName} ${teacher.user.lastName}`,
        code: teacher.user.username,
        phone: teacher.user.phone || '...',
        email: teacher.user.email
      }))

      setData(teachers)
      setFetchedData(teachers)
      setFilteredData(teachers)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTeachersData()
  }, [])

  useEffect(() => {
    setFilteredData(fetchedData)
  }, [fetchedData])

  const teachersConfig = {
    title: 'Teachers',
    columns: [
      { field: 'name', headerName: 'Name', flex: 0.1 },
      { field: 'code', headerName: 'Code', flex: 0.1 },
      { field: 'phone', headerName: 'Phone', flex: 0.1 },
      { field: 'email', headerName: 'Class', flex: 0.1 },
      {
        field: 'actions',
        headerName: 'Actions',
        flex: 0.1,
        renderCell: params => (
          <OptionsMenu
            id={params.id}
            iconButtonProps={{ size: 'small', sx: { color: 'text.secondary' } }}
            options={['Details', 'Upgrade', 'Edit', 'Delete']}
            setSelectedItem={setSelectedItem}
          />
        )
      }
    ]
  }

  // function that helps with filtering by search and select
  const applyFilters = (searchValue, filters, selectedDate) => {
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

    if (selectedDate) {
      const formattedDate = `${selectedDate.getFullYear()}-${
        selectedDate.getMonth() + 1 < 10 ? `0` + (selectedDate.getMonth() + 1).toString() : selectedDate.getMonth() + 1
      }-${selectedDate.getDate()}`
      filtered = filtered.filter(item => item.date === formattedDate)
    }

    setFilteredData(filtered)
  }

  useEffect(() => {
    if (selectedItem && selectedItem.action == 'Edit') {
      const selectedId = selectedItem.id
      teacherDialogRef.current.editTeacher(selectedId)
    } else if (selectedItem && selectedItem.action == 'Delete') {
      setOpenDialog(true)
    } else if (selectedItem && selectedItem.action == 'Upgrade') {
      setOpenDialogUpgrade(true)
      console.log(selectedItem.id)
    }
  }, [selectedItem])

  // Function to handle date filter change
  const handleDateChange = date => {
    setSelectedDate(date)
    applyFilters(value, filters, date)
  }

  // clear date
  const clearDate = () => {
    setSelectedDate(null)
    applyFilters(value, filters, null)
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
    applyFilters(value, newFilters, selectedDate)
  }

  // clear search
  const clearSearch = () => {
    setValue('')
  }

  const handleSelectionModelChange = newSelection => {
    setSelectedRows(newSelection)
  }

  const handleAddNewTeacher = () => {
    teacherDialogRef.current.addNewTeacher()
  }

  const handleDeleteTeachers = async () => {
    try {
      const accessToken = Cookies.get('AccessToken')
      if (selectedItem) {
        await axios.delete(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/teachers`, {
          headers: {
            Authorization: `Bearer ${accessToken}`
          },
          data: {
            ids: [...selectedRows, selectedItem.id]
          }
        })
        setData(data.filter(e => e.id != selectedItem.id))
        setFetchedData(fetchedData.filter(e => e.id != selectedItem.id))
        setFilteredData(filteredData.filter(e => e.id != selectedItem.id))
      } else {
        await axios.delete(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/teachers`, {
          headers: {
            Authorization: `Bearer ${accessToken}`
          },
          data: {
            ids: selectedRows
          }
        })
        setData(data.filter(item => !selectedRows.includes(item.id)))
        setFetchedData(fetchedData.filter(item => !selectedRows.includes(item.id)))
        setFilteredData(filteredData.filter(item => !selectedRows.includes(item.id)))
      }

      setSelectedRows([])

      setOpen(true)
      setSnackType('success')
      setSnackMessage(`${selectedRows.length > 0 ? 'Teachers' : 'Teacher'} deleted successfully`)
    } catch (error) {
      console.log(error)
      setOpen(true)
      setSnackType('error')
      setSnackMessage(error.message)
    } finally {
      setOpenDialog(false)
    }
  }

  const handleUpgradeTeachers = async () => {
    try {
      const accessToken = Cookies.get('AccessToken')
      if (selectedItem) {
        await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/upgrade-teacher/${selectedItem.id}`, {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        })
      }
      setOpen(true)
      setSnackType('success')
      setSnackMessage(`Teacher upgraded to the current year`)
    } catch (error) {
      setOpen(true)
      setSnackType('error')
      console.log(error)
      setSnackMessage(error.response.data.message)
    }
  }

  const renderSelectFilters = () => {
    return teachersConfig.columns.map(column => {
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
            <MenuItem value=''>{`Filter by ${column.field}...`}</MenuItem>
            {column.options.map(option => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </CustomTextField>
        )
      } else if (column.date) {
        return (
          <DatePickerWrapper width={'100%'}>
            <DatePicker
              key={column.field}
              selected={selectedDate}
              onChange={handleDateChange}
              placeholderText={`Select ${column.headerName}`}
              customInput={
                <CustomTextField
                  fullWidth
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
          </DatePickerWrapper>
        )
      }

      return null
    })
  }

  return (
    <>
      <Card>
        <CardHeader title={<Translations text={teachersConfig.title} />} />
        <Box
          sx={{
            gap: 2,
            mb: 3,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center',
            justifyContent: 'space-between',
            p: theme => theme.spacing(2, 5, 4, 5)
          }}
        >
          {renderSelectFilters()} {/* select inputs for the filter of the data */}
        </Box>
        <Divider />
        <Box
          sx={{
            gap: 2,
            mt: 2,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            p: theme => theme.spacing(2, 5, 4, 5)
          }}
        >
          <CustomTextField
            fullWidth
            value={value}
            placeholder={`Search ${teachersConfig.title}...`}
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
          <div
            style={{
              minHeight: '1px',
              width: '20vw'
            }}
          ></div>
          <Button
            onClick={handleAddNewTeacher}
            variant='contained'
            endIcon={<Icon fontSize='1.125rem' icon='mi:add' />}
          >
            <Translations text='Add' /> <Translations text={teachersConfig.title} />
          </Button>
          <Button
            onClick={() => {
              setOpenDialog(true)
            }}
            variant='contained'
            color='error'
            disabled={selectedRows.length === 0}
            endIcon={<Icon icon='tabler:trash' fontSize={20} />}
          >
            Delete
          </Button>
        </Box>

        <div style={{ position: 'relative', height: '100%', width: '100%' }}>
          {loading && (
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 1
              }}
            >
              <CircularProgress />
            </div>
          )}
          <DataGrid
            autoHeight
            pagination
            rows={filteredData}
            rowHeight={60}
            columns={teachersConfig.columns}
            checkboxSelection
            disableRowSelectionOnClick
            pageSizeOptions={[5, 7, 10, 100]}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            rowSelectionModel={selectedRows}
            onRowSelectionModelChange={handleSelectionModelChange}
          />
        </div>
      </Card>
      <TeacherDialog ref={teacherDialogRef} teachers={filteredData} setTeachers={setFilteredData} />
      <DialogAlert
        open={openDialog}
        setOpenDialog={setOpenDialog}
        action={handleDeleteTeachers}
        message={'Are you sure ?'}
      />
      <Snack
        open={open}
        setOpen={setOpen}
        snackMessage={snackMessage}
        snackType={snackType}
        setSnackMessage={setSnackMessage}
        setSnackType={setSnackType}
      />
      <DialogAlert
        open={openDialogUpgrade}
        setOpenDialog={setOpenDialogUpgrade}
        action={handleUpgradeTeachers}
        message={'Are you sure you want to upgrade the Teacher ?'}
      />
    </>
  )
}

export default Teachers
