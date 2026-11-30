import { useState } from 'react';
import { StyleSheet, TextInput, View, Button, Alert, TouchableOpacity, Text, Platform } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import ClearDataBaseButton from '../components/ClearDataBaseButton/ClearDataBaseButton';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

const LoginSreen = () => {
    const [username, onChangeUser] = useState('');
    const [password, onChangePassword] = useState('');
    const [adminCode, setAdminCode] = useState('');

    const router = useRouter();

    const handleRegister = async () => {
        console.log(`using Register button`); 
        if(!username || !password)
        {
            Alert.alert('Error', 'Provide both user and password')
            console.log('Error', 'Provide both user and password')
            return;
        }

        const response = await fetch('http://localhost:3000/api/auth/signup', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
        body: JSON.stringify({
            username: username,
            password: password,
            adminCode: adminCode,
        }),
        })

        if (response.ok) {
            setAdminCode('');

            if (Platform.OS === 'web') {
                window.alert('Registration successful. Login now.');
            } else {
                Alert.alert('Success', 'Registration successful. Login now.');
            }
        } else {
            const data = await response.json();
            const message = data.error || 'Registration failed';

            if (Platform.OS === 'web') {
                window.alert(message);
            } else {
                Alert.alert('Error', message);
            }
        }
    }

    const handleLogin = async () => {
        //console.log(`using Login button`); 
        if(!username || !password) {
            Alert.alert('Error', 'Provide both user and password');
            console.log('Error', 'Provide both user and password');
            return;
        }
        try {
            const response = await fetch('http://localhost:3000/api/auth/login', {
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

            if (!response.ok) {
                //Alert.alert('failed login maybe due to Invalid credentials');
                console.log('failed login maybe due to Invalid credentials');
                return;
            }

            if(Platform.OS === 'web'){
                localStorage.setItem('token', data.token);
            }
            else{
                await SecureStore.setItemAsync('token', data.token);
            }

            router.replace('/goto_FolderListScreen');

        } catch (error) {
            console.error('Login error:', error);
            Alert.alert('Error', 'Could not connect to server');
        }

        // const userId = data.user_id;
        
        // if(response.ok)
        // {
        //     router.push({
        //     pathname: '/goto_FolderListScreen', 
        //     params: { username, userId},
        //     });
        // }
        // else {Alert.alert('failed login', data.message); console.log('failed login');}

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
                <TextInput
                    style={styles.input}
                    onChangeText={setAdminCode}
                    value={adminCode}
                    placeholder="Administrator code (optional)"
                    autoCorrect={false}
                    autoCapitalize="none"
                    secureTextEntry={true}
                />                
                <View style={styles.container}>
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
        width: 200,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,      // Rounded corners
        alignSelf: 'center',  // Centers the button
        marginTop: 8,
    },
    registerButton: {
        backgroundColor: '#ff3318',
        width: 200,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,      // Rounded corners
        alignSelf: 'center',  // Centers the button
        marginTop: 16,
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default LoginSreen;