import { createSlice } from '@reduxjs/toolkit'

let year = new Date().getFullYear()
let nextYear = year + 1
let yearName = year + '/' + nextYear

const initialState = {
  value: yearName
}

export const yearSlice = createSlice({
  name: 'year',
  initialState,
  reducers: {
    setAppYear: (state, action) => {
      // Redux Toolkit allows us to write "mutating" logic in reducers. It
      // doesn't actually mutate the state because it uses the Immer library,
      // which detects changes to a "draft state" and produces a brand new
      // immutable state based off those changes
      state.value = action.payload
    }
  }
})

// Action creators are generated for each case reducer function
export const { setAppYear } = yearSlice.actions

export default yearSlice.reducer
