
// export default function Index() {
//     return <SearchBar />;
// }


import {View, Text, Image, ScrollView, TextInput, StyleSheet, Button,} from 'react-native';
import React, { useState } from 'react';

import SearchBar from './searchbar';
import FolderListScreen from '../screens/FolderListScreen';
import TextInputExample from '../screens/LoginScreen';

const App = () => {

  //const [showDetails, setShowDetails] = useState(false);

  return (
    <ScrollView>
        {/* <View>
            <Button title="Toggle" onPress={() => setShowDetails(!showDetails)} />
            {showDetails ? <SearchBar /> : <FolderListScreen />}
        </View> */}
        <View>
          <TextInputExample/>
        </View>

        {/* <TextInput
            style={{
            height: 40,
            borderColor: 'gray',
            borderWidth: 1,
            }}
            defaultValue="You can type in me"
        /> */}
    </ScrollView>
  );
};

export default App;
