import { useState } from 'react';
import { StyleSheet, TextInput, View, Button, Alert, TouchableOpacity, Text, Platform } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import ClearDataBaseButton from '../components/ClearDataBaseButton/ClearDataBaseButton';
import { useRouter } from 'expo-router';

const LoginSreen = () => {
    const [username, onChangeUser] = useState('');
    const [password, onChangePassword] = useState('');

    const router = useRouter();

    // const handleDBreset = () => {
    // //     console.log(`using DB reset button`);
        
    //     router.push({
    //     pathname: '/goto_FolderListScreen', 
    //     // params: { folderId, folderName },
    //     });
    // };

    const handleRegister = async () => {
        console.log(`using Register button`); 
        if(!username || !password)
        {
            Alert.alert('Error', 'Provide both user and password')
            console.log('Error', 'Provide both user and password')
        }

        const response = await fetch('http://localhost:3000/signup', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username,
                password: password,
            }),
        })

        if(response.ok) {Alert.alert('Login now');}
        else{Alert.alert('Register failed');}
    }

    const handleLogin = async () => {
        console.log(`using Login button`); 
        if(!username || !password) {
            Alert.alert('Error', 'Provide both user and password')
            console.log('Error', 'Provide both user and password')
        }

        const response = await fetch('http://localhost:3000/login', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username,
                password: password,
            }),
        });
    
        const data = await response.json();
        const userId = data.user_id;
        console.log(JSON.stringify(data, null, 2));
        
        if(response.ok)
        {
            // if (Platform.OS === 'web') {
            //     // Runs if opened in a browser (Firefox, Chrome, etc.)
            //     //window.alert('Login now');
            //     alert('Login now');
            // } else {
            //     // Runs if opened on iOS or Android app
            //     Alert.alert('Login now');
            // }
            //console.log('auth token', data.token);
            router.push({
            pathname: '/goto_FolderListScreen', 
            params: { username, userId},
            });
        }
        else {Alert.alert('failed login', data.message); console.log('failed login');}

    }

    return (
        <SafeAreaProvider>
            <SafeAreaView style={styles.background}>
                <TextInput
                    style={styles.input}
                    onChangeText={onChangeUser}
                    value={username}
                    placeholder="username"
                    autoCorrect={false}
                    enterKeyHint="next"
                    textContentType='username'
                />
                <TextInput
                    style={styles.input}
                    onChangeText={onChangePassword}
                    value={password}
                    placeholder="password"
                    autoCorrect={false}
                    textContentType='password'
                    secureTextEntry={true}
                />
                <View style={styles.container}>
                {/* <Button
                    title="Login"
                    onPress={handleLogin}
                    color="#2196F3"
                />
                <Button
                    title="Register"
                    onPress={handleRegister}
                    color="#ff3318"
                /> */}
                <TouchableOpacity 
                    onPress={handleLogin} 
                    style={styles.loginButton}
                >
                    <Text style={styles.buttonText}>Login</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    onPress={handleRegister} 
                    style={styles.registerButton}
                >
                    <Text style={styles.buttonText}>Register</Text>
                </TouchableOpacity>
                {/* <TouchableOpacity 
                    onPress={handleDBreset} 
                    style={styles.registerButton}
                >
                    <Text style={styles.buttonText}>Fake Login</Text>
                </TouchableOpacity> */}
                <ClearDataBaseButton />
                </View>
            </SafeAreaView>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    background: {
        backgroundColor: '#f2ebd0ff',
    },
    input: {
        height: 60,
        width: 600,
        margin: 12,
        borderWidth: 1,
        padding: 10,
        fontSize: 18,
        borderRadius: 8, 
        alignSelf: 'center',
        backgroundColor: '#ffffffff'
    },
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loginButton: {
        backgroundColor: '#2196F3',
        width: 200,          // Or a fixed width like 250
        height: 50,           // Explicit height
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,      // Rounded corners
        alignSelf: 'center',  // Centers the button
        marginTop: 8,
    },
    registerButton: {
        backgroundColor: '#ff3318',
        width: 200,          // Or a fixed width like 250
        height: 50,           // Explicit height
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,      // Rounded corners
        alignSelf: 'center',  // Centers the button
        marginTop: 16,
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 18,         // Adjust text size freely
        fontWeight: 'bold',
    },
});

export default LoginSreen;