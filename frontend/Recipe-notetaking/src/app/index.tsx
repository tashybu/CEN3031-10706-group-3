
// export default function Index() {
//     return <SearchBar />;
// }


import {View, Text, Image, ScrollView, TextInput, StyleSheet, Button,} from 'react-native';
import React, { useState } from 'react';

import SearchBar from './searchbar';
import FolderListScreen from '../screens/FolderListScreen';
import TextInputExample from '../screens/LoginScreen';

const App = () => {
  return (
    <ScrollView>
        <View>
          <TextInputExample/>
        </View>
    </ScrollView>
  );
};

export default App;
