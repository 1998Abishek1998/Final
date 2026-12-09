import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { actionTypes } from "../../actions/types";
import { styled } from "@mui/system";
import SideBar from "./SideBar/SideBar";
import FriendsSideBar from "./FriendsSideBar/FriendsSideBar";
import Messenger from "./Messenger/Messenger";
import { connectWithSocketServer, UserDetails } from "../../socket/socketConnection";
import { useAppSelector } from "../../store";
import VideoChat from "../../components/VideoChat";
import IncomingCall from "../../components/IncomingCall"
import SharedLayout from "./SharedLayout";
import PostPage from "./PostPage";
import Postedit from "./post-edit"
import SharedLayoutv2 from "./SharedLayoutv2";
import Navbar  from "../../components/navbar";
import { useAppContext } from "../../context/appContext";


const Wrapper = styled("div")({
    width: "100%",
    height: "calc(100vh - 70px)",
    display: "flex",
    marginTop:"70px"
});

const Dashboard = () => {
    const {user, token} = useAppContext()
    const localStream = useAppSelector((state) => state.videoChat.localStream);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    
    useEffect(() => {
         if(user && token) {
            // One login (POST /api/v1/auth/login) fills the context; mirror it into the
            // Redux auth state that the chat and call components read.
            const userDetails = {
                _id: user._id || user.Id,
                email: user.email,
                token,
                username: user.username,
            };
            dispatch({ type: actionTypes.authenticate, payload: userDetails });
            // connect to socket server
            connectWithSocketServer(userDetails as UserDetails);
        }else{
            navigate({
                pathname:'/',
            })
        }
    }, [user, token, navigate, dispatch]);


    return (
        <>            
        <Navbar/>
        <Wrapper>   
            <SideBar />
            <FriendsSideBar />
            <Messenger />
            {localStream && <VideoChat />}
            <IncomingCall/>
        </Wrapper>
        </>
    );
};

export {Dashboard, SharedLayout, PostPage,Postedit ,SharedLayoutv2};
