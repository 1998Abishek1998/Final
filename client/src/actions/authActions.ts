import { Dispatch,  } from "redux";
import {login} from "../api/api";
import { LoginArgs } from "../api/types";
import { showAlert } from "./alertActions";
import {actionTypes} from "./types";


export const loginUser = (credentials: LoginArgs) => {
    return async (dispatch: Dispatch) => {
        const response = await login(credentials);
    
        if ("error" in response) {
            dispatch({
                type: actionTypes.authError,
                payload: response.message
            })

            dispatch(showAlert(response.message));
        } else {
            localStorage.setItem("user", JSON.stringify(response.userDetails));
            dispatch({
                type: actionTypes.authenticate,
                payload: response.userDetails
            })

            dispatch(showAlert(`Hi, ${response.userDetails.username}`));
        }
    }
} 



export const autoLogin = () => {
    return async (dispatch: Dispatch) => {
        const currentUser = JSON.parse(
            localStorage.getItem("user") || "{}"
        );

        if (currentUser.token) {
            dispatch({
                type: actionTypes.authenticate,
                payload: currentUser,
            });
        }

    }
}


export const logoutUser = () => {
    return async (dispatch: Dispatch) => {
        localStorage.removeItem("user");
        dispatch({
            type: actionTypes.logout,
        });

        dispatch({
            type: actionTypes.resetChat
        })
    }
}