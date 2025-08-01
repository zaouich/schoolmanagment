import { Card, CardHeader } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import axios from 'axios'
import Cookies from 'js-cookie'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'

const Absences = () => {
  const serverSideUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`
  const [loading, setLoading] = useState(true)

  // ! columns
  const columns = [
    {
      field: 'date',
      headerName: 'Date',
      flex: 0.1
    },

    {
      field: 'time',
      headerName: 'Time',
      flex: 0.1
    },
    {
      field: 'type',
      headerName: 'Type',
      flex: 0.1
    },
    {
      field: 'semester',
      headerName: 'Semester',
      flex: 0.1
    },
    {
      field: 'justified',
      headerName: 'Justified',
      flex: 0.1
    }
  ]

  // ! rows

  const [absences, setAbsences] = useState([])

  useEffect(() => {
    const config = {
      url: `${serverSideUrl}/users`,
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
        setAbsences(
          res.data.absences.map(el => {
            const { id, date, from, to, type, is_justified, semester } = el

            return {
              id,
              time: `${from.slice(0, -3).replace(':', 'h')} - ${to.slice(0, -3).replace(':', 'h')}`,
              justified: is_justified == 0 ? 'false' : 'true',
              date,
              type,
              semester
            }
          })
        )
        setLoading(false)
      })
      .catch(err => {
        console.log(err)
        alert(err.response.data.message)
      })
  }, [useRouter()])

  return (
    <Card>
      <CardHeader title='Your absences for the year' />
      <DataGrid
        localeText={{ noRowsLabel: 'No absences yet' }}
        loading={loading}
        columns={columns}
        rows={absences}
        autoHeight
      />
    </Card>
  )
}

export default Absences
