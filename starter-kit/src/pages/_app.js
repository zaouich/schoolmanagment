// ** Next Imports
import Head from 'next/head'
import { Router, useRouter } from 'next/router'
import { store } from 'src/store/'
import { Provider, useDispatch, useSelector } from 'react-redux'

// ** Loader Import
import NProgress, { set } from 'nprogress'

// ** Emotion Imports
import { CacheProvider } from '@emotion/react'

// ** Config Imports

import themeConfig from 'src/configs/themeConfig'

// ** Fake-DB Import
import 'src/@fake-db'

// ** Third Party Import
import { Toaster } from 'react-hot-toast'

// ** Component Imports
import UserLayout from 'src/layouts/UserLayout'

import ThemeComponent from 'src/@core/theme/ThemeComponent'

// ** Spinner Import
import Spinner from 'src/@core/components/spinner'

// ** Contexts

import { SettingsConsumer, SettingsProvider } from 'src/@core/context/settingsContext'

// ** Styled Components
import ReactHotToast from 'src/@core/styles/libs/react-hot-toast'

// ** Utils Imports
import { createEmotionCache } from 'src/@core/utils/create-emotion-cache'

// ** Prismjs Styles
import 'prismjs'
import 'prismjs/themes/prism-tomorrow.css'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-tsx'

// ** React Perfect Scrollbar Style
import 'react-perfect-scrollbar/dist/css/styles.css'
import 'src/iconify-bundle/icons-bundle-react'

// ** Global css styles
import '../../styles/globals.css'
import { useEffect, useState } from 'react'

import Cookies from 'js-cookie'
import axios from 'axios'
import { addUser, signUser } from 'src/store/apps/user'
import 'src/configs/i18n'
import { useSettings } from 'src/@core/hooks/useSettings'

const clientSideEmotionCache = createEmotionCache()

// ** Pace Loader

// ** Configure JSS & ClassName
const App = props => {
  const { settings, saveSettings } = useSettings()
  const [loaded, setLoaded] = useState(false)
  const [user, setUser] = useState(null)

  if (themeConfig.routingLoader) {
    Router.events.on('routeChangeStart', () => {
      NProgress.start()
    })
    Router.events.on('routeChangeError', () => {
      NProgress.done()
    })
    Router.events.on('routeChangeComplete', () => {
      NProgress.done()
    })
  }

  const router = useRouter()

  useEffect(() => {
    // get the local storage
    const AccessToken = Cookies.get('AccessToken')

    const axiosConfig = {
      method: 'get',
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/checkLogin`,
      headers: {
        Authorization: `Bearer ${AccessToken}`,
        'Content-Type': 'application/json'
      }
    }
    axios(axiosConfig)
      .then(response => {
        store.dispatch(signUser(response.data.user))
        const adminPaths = ['/students', '/levels', '/teachers', '/classes', '/levels', '/subjects', '/absences']
        if (adminPaths.includes(router.pathname) && response.data.user.role != 'admin') {
          return router.push('/')
        }

        /*  const classesAxiosConfig = {
          method: 'get',
          url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/classes`,
          headers: {
            Authorization: `Bearer ${AccessToken}`,
            'Content-Type': 'application/json'
          }
        }
        axios(classesAxiosConfig).then(el => {
          store.dispatch(signClasses(el.data))
        }) */
      })
      .catch(error => {
        console.log('errr', error)
        router.push('/login')
      })
      .finally(() => {
        setTimeout(() => {
          setLoaded(true)
        }, 1000)
      })
  }, [])

  const { Component, emotionCache = clientSideEmotionCache, pageProps } = props

  // Variables
  const contentHeightFixed = Component.contentHeightFixed ?? false

  const getLayout =
    Component.getLayout ?? (page => <UserLayout contentHeightFixed={contentHeightFixed}>{page}</UserLayout>)
  const setConfig = Component.setConfig ?? undefined

  return (
    <CacheProvider value={emotionCache}>
      <Provider store={store}>
        <Head>
          <title>{`${themeConfig.templateName} - Material Design React Admin Template`}</title>
          <meta
            name='description'
            content={`${themeConfig.templateName} – Material Design React Admin Dashboard Template – is the most developer friendly & highly customizable Admin Dashboard Template based on MUI v5.`}
          />
          <meta name='keywords' content='Material Design, MUI, Admin Template, React Admin Template' />
          <meta name='viewport' content='initial-scale=1, width=device-width' />
        </Head>

        <SettingsProvider {...(setConfig ? { pageSettings: setConfig() } : {})}>
          <SettingsConsumer>
            {({ settings }) => {
              return (
                <ThemeComponent settings={settings}>
                  {loaded ? getLayout(<Component {...pageProps} />) : <Spinner />}
                  <ReactHotToast>
                    <Toaster position={settings.toastPosition} toastOptions={{ className: 'react-hot-toast' }} />
                  </ReactHotToast>
                </ThemeComponent>
              )
            }}
          </SettingsConsumer>
        </SettingsProvider>
      </Provider>
    </CacheProvider>
  )
}

export default App
