import { Link } from 'expo-router';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
    return (
        <SafeAreaView>
            <Text>Profile</Text>
            <Link href="/backend-test" style={{ paddingVertical: 16 }}>后端接口联调</Link>
        </SafeAreaView>
    );
}
