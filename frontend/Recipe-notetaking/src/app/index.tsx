
// export default function Index() {
//     return <SearchBar />;
// }

import {View, Text, Image, ScrollView, TextInput, StyleSheet, Button,} from 'react-native';
import React, { useState } from 'react';

import SearchBar from '../components/SearchBar/searchbar';
import FolderListScreen from '../screens/FolderListScreen';
import LoginSreen from '../screens/LoginScreen';

const App = () => {
  return (
    <ScrollView>
        <View>
          <LoginSreen/>
        </View>
    </ScrollView>
  );
};

export default App;
