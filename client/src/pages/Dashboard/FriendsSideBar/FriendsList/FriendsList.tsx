import React from "react";
import { styled } from "@mui/system";
import FriendsListItem from "./FriendsListItem";
import { useAppSelector } from "../../../../store";

const MainContainer = styled("div")({
  flexGrow: 1,
  width: "100%",
});

const FriendsList = () => {
  const { friends, onlineUsers } = useAppSelector(state => state.friends);

  const modifiedFriends = friends.map(friend => {
    const isOnline = onlineUsers.find(user => user.userId === friend.id);

    return {...friend, isOnline: !!isOnline};
  })

  return (
    <MainContainer>
      {modifiedFriends.map((f) => (
        <FriendsListItem
          username={f.username}
          id={f.id}
          key={f.id}
          isOnline={f.isOnline}
          email= {f.email}
        />
      ))}
    </MainContainer>
  );
};

export default FriendsList;
