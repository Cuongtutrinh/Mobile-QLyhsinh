import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const adminAccount = {
    username: 'admin',
    password: 'admin123'
};

export default function DangNhap({ navigation }) {
    const [showPassword, setShowPassword] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = () => {
        setIsLoading(true);
        
        // Simulate loading
        setTimeout(() => {
            if (username === adminAccount.username && password === adminAccount.password) {
                Alert.alert('Đăng nhập thành công', 'Chào mừng quản trị viên!', [
                    { text: 'OK', onPress: () => navigation.navigate('MainTabs') }
                ]);
            } else {
                Alert.alert('Đăng nhập thất bại', 'Sai tài khoản hoặc mật khẩu');
            }
            setIsLoading(false);
        }, 1000);
    };

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <View style={styles.loginContainer}>
                <Text style={styles.header}>ĐĂNG NHẬP QUẢN TRỊ</Text>
                
                <View style={styles.inputContainer}>
                    <Ionicons name="person" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="Tài khoản"
                        placeholderTextColor="#888"
                        value={username}
                        onChangeText={setUsername}
                        autoCapitalize="none"
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Ionicons name="lock-closed" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        placeholder="Mật khẩu"
                        placeholderTextColor="#888"
                        secureTextEntry={!showPassword}
                        value={password}
                        onChangeText={setPassword}
                    />
                    <TouchableOpacity 
                        onPress={() => setShowPassword(!showPassword)}
                        style={styles.eyeIcon}
                    >
                        <Ionicons
                            name={showPassword ? 'eye' : 'eye-off'}
                            size={20}
                            color="#666"
                        />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity 
                    style={[styles.button, isLoading && styles.buttonDisabled]} 
                    onPress={handleLogin}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <Text style={styles.buttonText}>ĐANG XỬ LÝ...</Text>
                    ) : (
                        <Text style={styles.buttonText}>ĐĂNG NHẬP</Text>
                    )}
                </TouchableOpacity>

                <Text style={styles.note}>* Chỉ dành cho quản trị viên hệ thống</Text>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: '#f8f9fa',
    },
    loginContainer: {
        padding: 30,
        marginHorizontal: 20,
        borderRadius: 15,
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    header: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 30,
        color: '#333',
        textAlign: 'center',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
        marginBottom: 25,
        paddingBottom: 5,
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        height: 40,
        color: '#333',
        fontSize: 16,
    },
    eyeIcon: {
        padding: 5,
    },
    button: {
        width: '100%',
        height: 50,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#0066cc',
        marginTop: 20,
        marginBottom: 15,
    },
    buttonDisabled: {
        backgroundColor: '#99c2ff',
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    note: {
        fontSize: 12,
        color: '#999',
        textAlign: 'center',
        marginTop: 10,
    },
});