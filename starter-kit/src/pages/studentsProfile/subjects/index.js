import { Card, CardHeader } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import axios from 'axios'
import Cookies from 'js-cookie'
import { useEffect, useState } from 'react'

const Subjects = () => {
  const [subjects, setSubjects] = useState([])
  useEffect(() => {
    const config = {
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${Cookies.get('AccessToken')}`
      },
      params: {
        app_year: Cookies.get('SelectedYear')
      }
    }
    axios(config)
      .then(res => {
        setSubjects(res.data.subjects)
      })
      .catch(err => {
        console.log(err)
        alert(err.response.data.message)
      })
  }, [])

  const columns = [
    {
      field: 'name',
      headerName: 'Subject Name',
      flex: 0.1
    },
    {
      field: 'coefficient',
      headerName: 'Coefficient',
      flex: 0.1
    },
    {
      field: 'number_of_exams_in_first_semester',
      headerName: 'N Exams 1st Sem',
      flex: 0.1
    },
    {
      field: 'number_of_exams_in_second_semester',
      headerName: 'N Exams 2nd Sem',
      flex: 0.1
    }
  ]

  return (
    <Card>
      <CardHeader title='Subjects' />
      <DataGrid
        rows={subjects}
        columns={columns}
        pageSize={5}
        rowsPerPageOptions={[5]}
        disableSelectionOnClick
        autoHeight
      />
    </Card>
  )
}

export default Subjects
