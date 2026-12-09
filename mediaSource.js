import {Alert} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';

export async function chooseMediaSource({allowFile=false,imageOnly=false}={}) {
  const source=await new Promise(resolve=>{
    const options=[
      {text:'Câmara',onPress:()=>resolve('camera')},
      {text:'Fotografias',onPress:()=>resolve('gallery')},
    ];
    if(allowFile)options.push({text:'Ficheiro',onPress:()=>resolve('file')});
    else options.push({text:'Cancelar',style:'cancel',onPress:()=>resolve(null)});
    Alert.alert('Origem da imagem','Escolhe de onde vem o anexo.',options,{cancelable:true,onDismiss:()=>resolve(null)});
  });
  if(!source)return null;
  if(source==='file'){
    const result=await DocumentPicker.getDocumentAsync({type:[...(imageOnly?[]:['application/pdf']),'image/jpeg','image/png','image/webp'],copyToCacheDirectory:true,multiple:false});
    return result.canceled?null:result.assets?.[0];
  }
  const options={mediaTypes:['images'],quality:0.8};
  if(source==='camera'){
    const permission=await ImagePicker.requestCameraPermissionsAsync();
    if(!permission.granted){Alert.alert('Câmara','Permite o acesso à câmara nas definições do telemóvel.');return null;}
  }
  const result=source==='camera'?await ImagePicker.launchCameraAsync(options):await ImagePicker.launchImageLibraryAsync(options);
  const image=result.canceled?null:result.assets?.[0];
  if(!image)return null;
  const mimeType=image.mimeType||'image/jpeg';
  if(!['image/jpeg','image/png','image/webp'].includes(mimeType)){
    Alert.alert('Fotografia','Escolhe uma imagem JPEG, PNG ou WebP.');
    return null;
  }
  const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp'})[mimeType];
  return {...image,name:image.fileName||'fotografia.'+ext,mimeType,size:image.fileSize};
}
