import { useState, useEffect } from 'react'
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
import AddAbsences from './AddAbsences'
import Cookies from 'js-cookie'
import { Divider } from '@mui/material'
import DetailsOfAbsences from './DetailsOfAbsences'
import EditAbsences from './EditAbsences'
import Translations from 'src/layouts/components/Translations'

const Absences = () => {
  const [date, setDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [filteredData, setFilteredData] = useState([])
  const [filters, setFilters] = useState({})
  const [value, setValue] = useState('')
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 7 })
  const [selectedRows, setSelectedRows] = useState([])
  const [addAbsences, setAddAbsences] = useState(false)
  const [editAbsences, setEditAbsences] = useState(false)
  const [loading, setLoading] = useState(false)
  const [classes, setClasses] = useState([])
  const [fetchedClasses, setFetchedClasses] = useState([])
  const [fetchedData, setFetchedData] = useState([])
  const [selectedItem, setSelectedItem] = useState()
  const [data, setData] = useState([])
  const [showDetails, setShowDetails] = useState(false)
  const [detailsData, setDetailsData] = useState([])
  const [editData, setEditData] = useState([])
  /* table */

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
        setFetchedClasses(response.data)
        setClasses(classesName)
      } catch (error) {
        console.error('Error fetching data:', error)
      }
    }

    fetchData()
  }, [])

  // get the absences
  const fetchAbsencesData = async () => {
    try {
      setLoading(true)
      const accessToken = Cookies.get('AccessToken')
      const currentYear = Cookies.get('SelectedYear')
      // Fetch absences data
      const absencesResponse = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/absences?year_id=${currentYear}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      )

      const absencesData = absencesResponse.data

      setData(absencesData)

      setFetchedData(absencesData)
      setFilteredData(absencesData)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
      setAddAbsences(false)
    }
  }

  useEffect(() => {
    fetchAbsencesData()
  }, [])

  useEffect(() => {
    setFilteredData(fetchedData)
  }, [fetchedData])

  const handleAddAbsences = async () => {
    await fetchAbsencesData()
  }

  const absencesConfig = {
    title: 'Absences',
    columns: [
      { field: 'class', headerName: 'Class', flex: 0.1, options: classes },
      { field: 'semester', headerName: 'Semester', flex: 0.1, options: ['1', '2'] },
      { field: 'date', headerName: 'Date', flex: 0.1, date: true },
      { field: 'noAbsences', headerName: 'No Absences', flex: 0.1 },
      {
        field: 'actions',
        headerName: 'Actions',
        flex: 0.1,
        renderCell: params => (
          <OptionsMenu
            id={params.id}
            iconButtonProps={{ size: 'small', sx: { color: 'text.secondary' } }}
            options={['Details', 'Edit & Delete']}
            setSelectedItem={setSelectedItem}
          />
        )
      }
    ]
  }

  useEffect(() => {
    if (selectedItem && selectedItem != [] && selectedItem.action == 'Details') {
      const customSelect = [
        {
          classe_id: data[selectedItem.id].absences[0].classe_id,
          date: data[selectedItem.id].date,
          semester: data[selectedItem.id].semester
        }
      ]

      if (customSelect != []) {
        const fetchData = async () => {
          const accessToken = Cookies.get('AccessToken')
          const currentYear = Cookies.get('SelectedYear')

          const absenceDetails = await axios.get(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/absencess?year_id=${currentYear}&date=${customSelect[0].date}&classe=${customSelect[0].classe_id}&semester=${customSelect[0].semester}`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`
              }
            }
          )
          setDetailsData(absenceDetails)
          setShowDetails(true)
        }
        fetchData()
      }
    } else if (selectedItem && selectedItem != [] && selectedItem.action == 'Edit & Delete') {
      const customSelect = [
        {
          classe_id: data[selectedItem.id].absences[0].classe_id,
          date: data[selectedItem.id].date,
          semester: data[selectedItem.id].semester
        }
      ]

      if (customSelect != []) {
        const fetchData = async () => {
          const accessToken = Cookies.get('AccessToken')
          const currentYear = Cookies.get('SelectedYear')

          const absenceEdit = await axios.get(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/absencess?year_id=${currentYear}&date=${customSelect[0].date}&classe=${customSelect[0].classe_id}&semester=${customSelect[0].semester}`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`
              }
            }
          )
          setEditAbsences(true)
          setEditData(absenceEdit)
        }
        fetchData()
      }
    }
  }, [selectedItem])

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

  const handleCloseDetails = () => {
    setShowDetails(false)
  }

  const handleCloseEdit = () => {
    setEditAbsences(false)
  }

  const renderSelectFilters = () => {
    return absencesConfig.columns.map(column => {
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
        <CardHeader title={<Translations text={absencesConfig.title} />} />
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
          {renderSelectFilters()} {/* select inputs */}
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
            placeholder={`Search ${absencesConfig.title}...`}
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
            variant='contained'
            endIcon={<Icon fontSize='1.125rem' icon='mi:add' />}
            onClick={() => setAddAbsences(true)}
          >
            <Translations text='Add' /> <Translations text='Absences' />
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
            columns={absencesConfig.columns}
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
      <AddAbsences
        handleAddAbsences={handleAddAbsences}
        setAddAction={setAddAbsences}
        addAction={addAbsences}
        onClose={handleAddAbsences}
      />
      <DetailsOfAbsences show={showDetails} data={detailsData} handleClose={handleCloseDetails} />
      <EditAbsences
        handleEditAbsences={handleAddAbsences}
        data={editData}
        show={editAbsences}
        handleClose={handleCloseEdit}
      />
    </>
  )
}

export default Absences
