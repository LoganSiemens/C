import {AbsoluteFill, Composition} from 'remotion';

const MyComposition: React.FC = () => {
	return <AbsoluteFill style={{backgroundColor: 'white'}} />;
};

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="MyComposition"
				component={MyComposition}
				durationInFrames={150}
				fps={30}
				width={1280}
				height={720}
			/>
		</>
	);
};
