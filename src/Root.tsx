import React from 'react';
import {Composition,Audio,staticFile} from 'remotion';
import {Film} from './Film';
const Story:React.FC=()=> <><Film/><Audio src={staticFile('mix.wav')}/></>;
export const Root:React.FC=()=> <Composition id="DadGlory" component={Story} durationInFrames={2880} fps={30} width={1080} height={1920}/>;
